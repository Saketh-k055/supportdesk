import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authorization";
import { createCategorySchema } from "@/validations/category";

// GET - View all categories
export async function GET() {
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

    // 2. Fetch categories
    const categories = await prisma.category.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    // 3. Return categories
    return NextResponse.json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Fetch categories error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch categories",
      },
      { status: 500 },
    );
  }
}

// POST - Create a category
export async function POST(request: Request) {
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

    // 3. Validate category data
    const validation = createCategorySchema.safeParse(body);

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

    // 4. Create category in PostgreSQL
    const category = await prisma.category.create({
      data: validation.data,
    });

    // 5. Return created category
    return NextResponse.json(
      {
        success: true,
        message: "Category created successfully",
        data: category,
      },
      { status: 201 },
    );
  } catch (error) {
    // Handle duplicate category names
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

    console.error("Create category error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create category",
      },
      { status: 500 },
    );
  }
}
