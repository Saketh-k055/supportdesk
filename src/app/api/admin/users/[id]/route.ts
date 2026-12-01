import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authorization";
import { updateUserStatusSchema } from "@/validations/admin-user";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    // 1. Verify Admin permission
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

    // 2. Get target user ID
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

    // 4. Validate account status
    const validation = updateUserStatusSchema.safeParse(body);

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

    const { isActive } = validation.data;

    // 5. Find target user
    const targetUser = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 },
      );
    }

    // 6. Prevent Admin from deactivating their own account
    if (auth.user.id === id && !isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot deactivate your own account",
        },
        { status: 400 },
      );
    }

    // 7. Prevent deactivation of the last active Admin
    if (targetUser.role === "ADMIN" && targetUser.isActive && !isActive) {
      const activeAdminCount = await prisma.user.count({
        where: {
          role: "ADMIN",
          isActive: true,
        },
      });

      if (activeAdminCount <= 1) {
        return NextResponse.json(
          {
            success: false,
            message: "Cannot deactivate the last active Admin",
          },
          { status: 409 },
        );
      }
    }

    // 8. Update account status
    const updatedUser = await prisma.user.update({
      where: { id },

      data: {
        isActive,
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: isActive
        ? "User account activated successfully"
        : "User account deactivated successfully",
      data: updatedUser,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 },
      );
    }

    console.error("Update user status error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update user account",
      },
      { status: 500 },
    );
  }
}
