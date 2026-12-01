import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

import { changePasswordSchema } from "@/validations/profile";

// PATCH - Change logged-in user's password
export async function PATCH(request: Request) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      );
    }

    // 2. Read request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request" },
        { status: 400 },
      );
    }

    // 3. Validate password fields
    const validation = changePasswordSchema.safeParse(body);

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

    const { currentPassword, newPassword } = validation.data;

    // 4. Fetch current password hash
    const existingUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        passwordHash: true,
        isActive: true,
      },
    });

    if (!existingUser || !existingUser.isActive) {
      return NextResponse.json(
        { success: false, message: "Account not found or inactive" },
        { status: 404 },
      );
    }

    // 5. Verify current password
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      existingUser.passwordHash,
    );

    if (!passwordMatches) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect" },
        { status: 400 },
      );
    }

    // 6. Prevent reusing the current password
    const samePassword = await bcrypt.compare(
      newPassword,
      existingUser.passwordHash,
    );

    if (samePassword) {
      return NextResponse.json(
        {
          success: false,
          message: "New password must be different from current password",
        },
        { status: 400 },
      );
    }

    // 7. Hash the new password
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // 8. Update database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    // 9. Return safe response
    return NextResponse.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to change password" },
      { status: 500 },
    );
  }
}
