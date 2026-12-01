import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createTicketSchema } from "@/validations/ticket";
import { Prisma } from "@/generated/prisma/client";
import { ticketListQuerySchema } from "@/validations/ticket";

export async function GET(request: Request) {
  try {
    // 1. Check authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 },
      );
    }

    // 2. Read query parameters
    const url = new URL(request.url);

    const validation = ticketListQuerySchema.safeParse({
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
      search: url.searchParams.get("search") ?? "",
      status: url.searchParams.get("status") || undefined,
      priority: url.searchParams.get("priority") || undefined,
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid query parameters",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { page, limit, search, status, priority, assignedToId } =
      validation.data;

    const where: Prisma.TicketWhereInput = {};

    // Normal users can only see their own tickets
    if (user.role !== "ADMIN") {
      where.createdById = user.id;

      if (assignedToId) {
        return NextResponse.json(
          {
            success: false,
            message: "Only Admins can filter by assigned administrator",
          },
          { status: 403 },
        );
      }
    }

    // Only Admins can filter by assigned administrator
    if (user.role === "ADMIN" && assignedToId) {
      where.assignedToId = assignedToId === "UNASSIGNED" ? null : assignedToId;
    }
    // Filter by status
    if (status) {
      where.status = status;
    }

    // Filter by priority
    if (priority) {
      where.priority = priority;
    }

    // Search title and description
    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    // 4. Fetch tickets and total count together
    const [tickets, total] = await Promise.all([
      prisma.ticket.findMany({
        where,

        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          priority: true,
          createdAt: true,
          updatedAt: true,

          category: {
            select: {
              id: true,
              name: true,
            },
          },

          createdBy: {
            select: {
              id: true,
              name: true,
            },
          },

          assignedTo: {
            select: {
              id: true,
              name: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },

        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.ticket.count({
        where,
      }),
    ]);

    // 5. Calculate pagination
    const totalPages = Math.ceil(total / limit);

    // 6. Return results
    return NextResponse.json({
      success: true,

      data: tickets,

      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Fetch tickets error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch tickets",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    // 1. Check authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 },
      );
    }

    // 2. Read request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request",
        },
        { status: 400 },
      );
    }

    // 3. Validate ticket information
    const validation = createTicketSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { title, description, categoryId, priority } = validation.data;

    // 4. Verify category exists and is active
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected category is unavailable",
        },
        { status: 400 },
      );
    }

    // 5. Create ticket and initial history together
    const ticket = await prisma.ticket.create({
      data: {
        title,
        description,
        priority,
        status: "OPEN",

        // Get creator from authenticated session
        createdBy: {
          connect: {
            id: user.id,
          },
        },

        category: {
          connect: {
            id: category.id,
          },
        },

        // Record the initial ticket status
        history: {
          create: {
            oldStatus: null,
            newStatus: "OPEN",

            changedBy: {
              connect: {
                id: user.id,
              },
            },
          },
        },
      },

      // Return only safe information
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        createdAt: true,

        category: {
          select: {
            id: true,
            name: true,
          },
        },

        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },

        assignedTo: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // 6. Return success response
    return NextResponse.json(
      {
        success: true,
        message: "Ticket created successfully",
        data: ticket,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create ticket error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create ticket",
      },
      { status: 500 },
    );
  }
}
