import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authorization";
import { updateCategorySchema } from "@/validations/category";

// PATCH - Edit, activate or deactivate a category
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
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

    // 2. Get category ID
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

    // 4. Validate update data
    const validation = updateCategorySchema.safeParse(body);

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

    // 5. Update category in PostgreSQL
    const category = await prisma.category.update({
      where: {
        id,
      },
      data: validation.data,
    });

    // 6. Return updated category
    return NextResponse.json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    // Duplicate category name
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Category name already exists",
        },
        { status: 409 },
      );
    }

    // Category not found
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Category not found",
        },
        { status: 404 },
      );
    }

    console.error("Update category error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update category",
      },
      { status: 500 },
    );
  }
}
