import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const notificationTypes = [
  "TICKET_ASSIGNED",
  "TICKET_STATUS_CHANGED",
  "NEW_COMMENT",
] as const;

type NotificationTypeFilter = (typeof notificationTypes)[number];

// GET - Fetch notifications with filtering and pagination
export async function GET(request: Request) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    // 2. Read query parameters
    const { searchParams } = new URL(request.url);

    const pageParam = Number(searchParams.get("page") ?? "1");
    const limitParam = Number(searchParams.get("limit") ?? "20");

    const page =
      Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;

    const limit =
      Number.isSafeInteger(limitParam) && limitParam > 0
        ? Math.min(limitParam, 50)
        : 20;

    const rawType = searchParams.get("type");
    const rawRead = searchParams.get("read");

    // 3. Validate notification type
    if (
      rawType &&
      !notificationTypes.includes(rawType as NotificationTypeFilter)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid notification type" },
        { status: 400 },
      );
    }

    // 4. Validate read filter
    if (rawRead && !["all", "read", "unread"].includes(rawRead)) {
      return NextResponse.json(
        { success: false, message: "Invalid read filter" },
        { status: 400 },
      );
    }

    // 5. Build database filter
    const where: Prisma.NotificationWhereInput = {
      userId: user.id,
    };

    if (rawType) {
      where.type = rawType as NotificationTypeFilter;
    }

    if (rawRead === "read") {
      where.isRead = true;
    } else if (rawRead === "unread") {
      where.isRead = false;
    }

    // 6. Fetch notifications, filtered count and global unread count
    const [notifications, totalCount, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          type: true,
          title: true,
          message: true,
          isRead: true,
          createdAt: true,
          ticket: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),

      prisma.notification.count({ where }),

      prisma.notification.count({
        where: {
          userId: user.id,
          isRead: false,
        },
      }),
    ]);

    // 7. Return paginated response
    return NextResponse.json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Fetch notifications error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch notifications",
      },
      { status: 500 },
    );
  }
}
