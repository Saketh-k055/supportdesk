import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authorization";
import { assignTicketSchema } from "@/validations/ticket";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PATCH - Assign or reassign ticket
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    // 1. Check Admin permission
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        { status: auth.status },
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
        {
          success: false,
          message: "Invalid JSON request",
        },
        { status: 400 },
      );
    }

    // 4. Validate assignment data
    const validation = assignTicketSchema.safeParse(body);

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

    const { assignedToId } = validation.data;

    // 5. Verify ticket exists
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        assignedToId: true,
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    // 6. Verify the selected assignee is an Admin
    if (assignedToId !== null) {
      const admin = await prisma.user.findFirst({
        where: {
          id: assignedToId,
          role: "ADMIN",
          isActive: true,
        },
        select: {
          id: true,
          name: true,
        },
      });

      if (!admin) {
        return NextResponse.json(
          {
            success: false,
            message: "Selected assignee must be an Admin",
          },
          { status: 400 },
        );
      }
    }
    const newAssignedToId = validation.data.assignedToId;

    if (ticket.assignedToId === newAssignedToId) {
      return NextResponse.json({
        success: true,
        message: "Ticket is already assigned this way",
      });
    }

    // 7. Update ticket assignment
    const updatedTicket = await prisma.$transaction(async (tx) => {
      const updated = await tx.ticket.update({
        where: { id },
        data: {
          assignedToId: newAssignedToId,
        },
        include: {
          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      await tx.ticketHistory.create({
        data: {
          ticketId: id,
          changedById: auth.user.id,

          action: newAssignedToId ? "ASSIGNED" : "UNASSIGNED",

          oldAssignedToId: ticket.assignedToId,
          newAssignedToId,
        },
      });
      // Notify the newly assigned Admin.
      // Do not notify the Admin who performed the assignment.
      if (newAssignedToId && newAssignedToId !== auth.user.id) {
        await tx.notification.create({
          data: {
            userId: newAssignedToId,
            ticketId: id,
            type: "TICKET_ASSIGNED",
            title: "New ticket assigned",
            message: `The ticket "${ticket.title}" has been assigned to you.`,
          },
        });
      }
      return updated;
    });

    // 8. Return success
    return NextResponse.json({
      success: true,
      message: assignedToId
        ? "Ticket assigned successfully"
        : "Ticket unassigned successfully",
      data: updatedTicket,
    });
  } catch (error) {
    console.error("Ticket assignment error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to assign ticket",
      },
      { status: 500 },
    );
  }
}
