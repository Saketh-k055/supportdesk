import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createCommentSchema } from "@/validations/ticket";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// POST - Add a comment to a ticket and notify relevant users
export async function POST(request: Request, { params }: RouteContext) {
  try {
    // 1. Check authentication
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

    // 4. Validate comment
    const validation = createCommentSchema.safeParse(body);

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

    // 5. Find ticket and required information
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        status: true,
        createdById: true,
        assignedToId: true,
      },
    });

    // 6. Check ticket existence and ownership
    if (!ticket || (user.role !== "ADMIN" && ticket.createdById !== user.id)) {
      return NextResponse.json(
        { success: false, message: "Ticket not found" },
        { status: 404 },
      );
    }

    // 7. Prevent comments on resolved or cancelled tickets
    if (ticket.status === "RESOLVED" || ticket.status === "CANCELLED") {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot comment on a resolved or cancelled ticket",
        },
        { status: 409 },
      );
    }

    // 8. Prepare notification recipients
    // Exclude the person writing the comment and remove duplicates.
    const notificationRecipients = [
      ...new Set(
        [ticket.createdById, ticket.assignedToId].filter(
          (recipientId): recipientId is string =>
            Boolean(recipientId) && recipientId !== user.id,
        ),
      ),
    ];

    // 9. Create comment and notifications atomically
    const createdComment = await prisma.$transaction(async (tx) => {
      // Create the comment
      const comment = await tx.comment.create({
        data: {
          message: validation.data.message,
          ticketId: id,
          userId: user.id,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      });

      // Create notifications for the ticket creator and assigned Admin
      if (notificationRecipients.length > 0) {
        await tx.notification.createMany({
          data: notificationRecipients.map((recipientId) => ({
            userId: recipientId,
            ticketId: id,
            type: "NEW_COMMENT" as const,
            title: "New ticket comment",
            message: `${user.name} added a comment to "${ticket.title}".`,
          })),
        });
      }

      return comment;
    });

    // 10. Return successful response
    return NextResponse.json(
      {
        success: true,
        message: "Comment added successfully",
        data: createdComment,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Add ticket comment error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add comment",
      },
      { status: 500 },
    );
  }
}
