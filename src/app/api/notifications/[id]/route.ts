import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PATCH - Mark notification as read
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    // 2. Get notification ID
    const { id } = await params;

    // 3. Find notification belonging to current user
    const notification = await prisma.notification.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!notification) {
      return NextResponse.json(
        { success: false, message: "Notification not found" },
        { status: 404 },
      );
    }

    // 4. Mark as read if not already read
    if (!notification.isRead) {
      await prisma.notification.update({
        where: { id },
        data: {
          isRead: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (error) {
    console.error("Mark notification read error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update notification",
      },
      { status: 500 },
    );
  }
}
