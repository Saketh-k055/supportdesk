import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    // 2. Admin sees all tickets; User sees own tickets
    const where = user.role === "ADMIN" ? {} : { createdById: user.id };

    // 3. Prepare the last six months
    const now = new Date();

    const monthStarts = Array.from({ length: 6 }, (_, index) => {
      return new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    });

    // 4. Fetch statistics in parallel
    const [
      totalTickets,
      statusGroups,
      priorityGroups,
      recentTickets,
      resolutionEvents,
      monthlyCounts,
    ] = await Promise.all([
      prisma.ticket.count({ where }),

      prisma.ticket.groupBy({
        by: ["status"],
        where,
        _count: { id: true },
      }),

      prisma.ticket.groupBy({
        by: ["priority"],
        where,
        _count: { id: true },
      }),

      prisma.ticket.findMany({
        where,
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          status: true,
          priority: true,
          createdAt: true,
          category: {
            select: { name: true },
          },
        },
      }),

      // First resolution event for each ticket
      prisma.ticketHistory.findMany({
        where: {
          action: "STATUS_CHANGED",
          newStatus: "RESOLVED",
          ...(user.role === "ADMIN"
            ? {}
            : {
                ticket: {
                  is: {
                    createdById: user.id,
                  },
                },
              }),
        },
        orderBy: { createdAt: "asc" },
        select: {
          ticketId: true,
          createdAt: true,
          ticket: {
            select: {
              createdAt: true,
            },
          },
        },
      }),

      // Count tickets created in each month
      Promise.all(
        monthStarts.map((start) => {
          const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);

          return prisma.ticket.count({
            where: {
              ...where,
              createdAt: {
                gte: start,
                lt: end,
              },
            },
          });
        }),
      ),
    ]);

    // 5. Normalize status counts
    const statusCounts = {
      OPEN: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
      CANCELLED: 0,
    };

    for (const item of statusGroups) {
      statusCounts[item.status] = item._count.id;
    }

    // 6. Normalize priority counts
    const priorityCounts = {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
    };

    for (const item of priorityGroups) {
      priorityCounts[item.priority] = item._count.id;
    }

    // 7. Calculate resolution rate
    const resolutionRate =
      totalTickets > 0
        ? Math.round((statusCounts.RESOLVED / totalTickets) * 100)
        : 0;

    // 8. Calculate average time to first resolution
    const firstResolutionByTicket = new Map<
      string,
      { createdAt: Date; resolvedAt: Date }
    >();

    for (const event of resolutionEvents) {
      if (!firstResolutionByTicket.has(event.ticketId)) {
        firstResolutionByTicket.set(event.ticketId, {
          createdAt: event.ticket.createdAt,
          resolvedAt: event.createdAt,
        });
      }
    }

    const resolutionHours = Array.from(firstResolutionByTicket.values()).map(
      (event) => {
        return (
          (event.resolvedAt.getTime() - event.createdAt.getTime()) /
          (1000 * 60 * 60)
        );
      },
    );

    const averageResolutionHours =
      resolutionHours.length > 0
        ? Number(
            (
              resolutionHours.reduce((sum, hours) => sum + hours, 0) /
              resolutionHours.length
            ).toFixed(1),
          )
        : null;

    // 9. Prepare monthly trend
    const monthlyTrend = monthStarts.map((date, index) => ({
      month: date.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      }),
      tickets: monthlyCounts[index],
    }));

    // 10. Return dashboard data
    return NextResponse.json({
      success: true,
      data: {
        totalTickets,
        statusCounts,
        priorityCounts,
        recentTickets,
        resolutionRate,
        averageResolutionHours,
        monthlyTrend,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch dashboard statistics",
      },
      { status: 500 },
    );
  }
}
