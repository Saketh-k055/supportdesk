import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

import { updateProfileSchema } from "@/validations/profile";

// GET - Fetch logged-in user's profile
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

    // 2. Fetch profile information
    const profile = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 },
      );
    }

    // 3. Return safe profile data
    return NextResponse.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error("Fetch profile error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch profile" },
      { status: 500 },
    );
  }
}

// PATCH - Update logged-in user's profile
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

    // 3. Validate profile information
    const validation = updateProfileSchema.safeParse(body);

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

    const { name, email } = validation.data;

    // 4. Check whether another user already uses this email
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser && existingUser.id !== user.id) {
      return NextResponse.json(
        {
          success: false,
          message: "This email address is already registered",
        },
        { status: 409 },
      );
    }

    // 5. Update profile
    const updatedProfile = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        name,
        email,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // 6. Return updated profile
    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data: updatedProfile,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    // Handle duplicate email constraint
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This email address is already registered",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update profile" },
      { status: 500 },
    );
  }
}
