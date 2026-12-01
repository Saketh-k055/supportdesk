import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { requireAdmin } from "@/lib/authorization";

import {
  updateTicketStatusSchema,
  updateTicketSchema,
} from "@/validations/ticket";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET - Fetch individual ticket details
export async function GET(request: Request, { params }: RouteContext) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    const { id } = await params;

    const ticket = await prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        createdAt: true,
        updatedAt: true,

        createdById: true,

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
            email: true,
          },
        },

        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        comments: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            message: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },

        history: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            action: true,
            oldStatus: true,
            newStatus: true,
            oldAssignedToId: true,
            newAssignedToId: true,
            createdAt: true,
            changedBy: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    const isAdmin = user.role === "ADMIN";
    const isOwner = ticket.createdById === user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    const canEdit = ticket.status === "OPEN" && (isAdmin || isOwner);

    const canCancel =
      (ticket.status === "OPEN" && (isAdmin || isOwner)) ||
      (ticket.status === "IN_PROGRESS" && isAdmin);

    const canComment =
      ticket.status !== "RESOLVED" && ticket.status !== "CANCELLED";

    const { createdById, ...ticketData } = ticket;

    return NextResponse.json({
      success: true,
      data: ticketData,
      permissions: {
        canEdit,
        canCancel,
        canComment,
        canUpdateStatus: isAdmin,
      },
    });
  } catch (error) {
    console.error("Get ticket details error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch ticket details" },
      { status: 500 },
    );
  }
}

// PATCH - Admin updates ticket status
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status },
      );
    }

    const { id } = await params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request" },
        { status: 400 },
      );
    }

    const validation = updateTicketStatusSchema.safeParse(body);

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

    const existingTicket = await prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        status: true,
        createdById: true,
      },
    });
    if (!existingTicket) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    const newStatus = validation.data.status;

    if (existingTicket.status === newStatus) {
      return NextResponse.json({
        success: true,
        message: "Ticket already has this status",
      });
    }

    const allowedTransitions: Record<string, string[]> = {
      OPEN: ["IN_PROGRESS", "RESOLVED", "CANCELLED"],
      IN_PROGRESS: ["OPEN", "RESOLVED", "CANCELLED"],
      RESOLVED: ["OPEN"],
      CANCELLED: ["OPEN"],
    };

    if (!allowedTransitions[existingTicket.status]?.includes(newStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot change status from ${existingTicket.status} to ${newStatus}`,
        },
        { status: 409 },
      );
    }

    const updatedTicket = await prisma.$transaction(async (tx) => {
      const updated = await tx.ticket.update({
        where: { id },
        data: { status: newStatus },
        select: {
          id: true,
          title: true,
          status: true,
          updatedAt: true,
        },
      });

      await tx.ticketHistory.create({
        data: {
          ticketId: id,
          changedById: auth.user.id,
          action: "STATUS_CHANGED",
          oldStatus: existingTicket.status,
          newStatus,
        },
      });
      // Notify ticket creator about the status change.
      // Do not notify the person who performed the action.
      if (existingTicket.createdById !== auth.user.id) {
        await tx.notification.create({
          data: {
            userId: existingTicket.createdById,
            ticketId: id,
            type: "TICKET_STATUS_CHANGED",
            title: "Ticket status updated",
            message: `Your ticket "${existingTicket.title}" changed from ${existingTicket.status} to ${newStatus}.`,
          },
        });
      }

      return updated;
    });

    return NextResponse.json({
      success: true,
      message: "Ticket status updated successfully",
      data: updatedTicket,
    });
  } catch (error) {
    console.error("Update ticket status error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update ticket status" },
      { status: 500 },
    );
  }
}
// PUT - Edit ticket details
export async function PUT(request: Request, { params }: RouteContext) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    // 2. Get ticket ID
    const { id } = await params;

    // 3. Read request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request" },
        { status: 400 },
      );
    }

    // 4. Validate input
    const validation = updateTicketSchema.safeParse(body);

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

    // 5. Find ticket
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        createdById: true,
        status: true,
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    // 6. Check ownership or Admin permission
    const isAdmin = user.role === "ADMIN";
    const isOwner = ticket.createdById === user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    // 7. Only OPEN tickets can be edited
    if (ticket.status !== "OPEN") {
      return NextResponse.json(
        {
          success: false,
          message: "Only OPEN tickets can be edited",
        },
        { status: 409 },
      );
    }

    // 8. Update ticket
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        title: validation.data.title,
        description: validation.data.description,
        priority: validation.data.priority,
      },
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        status: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Ticket updated successfully",
      data: updatedTicket,
    });
  } catch (error) {
    console.error("Edit ticket error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update ticket" },
      { status: 500 },
    );
  }
}
// DELETE - Cancel ticket (soft cancellation)
export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    // 2. Get ticket ID
    const { id } = await params;

    // 3. Find ticket
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        createdById: true,
        status: true,
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    // 4. Check ownership or Admin permission
    const isAdmin = user.role === "ADMIN";
    const isOwner = ticket.createdById === user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    // 5. Check cancellation permission
    const canCancel =
      (ticket.status === "OPEN" && (isAdmin || isOwner)) ||
      (ticket.status === "IN_PROGRESS" && isAdmin);

    if (!canCancel) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot cancel this ticket",
        },
        { status: 409 },
      );
    }

    // 6. Update ticket and create history atomically
    const updatedTicket = await prisma.$transaction(async (tx) => {
      const updated = await tx.ticket.update({
        where: { id },
        data: {
          status: "CANCELLED",
        },
        select: {
          id: true,
          title: true,
          status: true,
          updatedAt: true,
        },
      });

      await tx.ticketHistory.create({
        data: {
          ticketId: id,
          changedById: user.id,
          action: "STATUS_CHANGED",
          oldStatus: ticket.status,
          newStatus: "CANCELLED",
        },
      });
      // Notify ticket creator if someone else cancelled the ticket.
      if (ticket.createdById !== user.id) {
        await tx.notification.create({
          data: {
            userId: ticket.createdById,
            ticketId: id,
            type: "TICKET_STATUS_CHANGED",
            title: "Ticket cancelled",
            message: `Your ticket "${ticket.title}" has been cancelled.`,
          },
        });
      }

      return updated;
    });

    return NextResponse.json({
      success: true,
      message: "Ticket cancelled successfully",
      data: updatedTicket,
    });
  } catch (error) {
    console.error("Cancel ticket error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to cancel ticket" },
      { status: 500 },
    );
  }
}
