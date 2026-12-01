import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authorization";
import { adminUsersQuerySchema } from "@/validations/admin-user";

export async function GET(request: Request) {
  try {
    // 1. Check Admin authorization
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

    // 2. Read query parameters
    const url = new URL(request.url);

    const validation = adminUsersQuerySchema.safeParse({
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
      search: url.searchParams.get("search") ?? "",
      role: url.searchParams.get("role") || undefined,
      status: url.searchParams.get("status") || undefined,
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

    const { page, limit, search, role, status } = validation.data;

    // 3. Build database filters
    const where: Prisma.UserWhereInput = {};

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (status) {
      where.isActive = status === "ACTIVE";
    }

    // 4. Fetch users and count concurrently
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,

        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },

        orderBy: {
          createdAt: "desc",
        },

        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.user.count({
        where,
      }),
    ]);

    // 5. Return result
    return NextResponse.json({
      success: true,
      count: users.length,
      total,
      data: users,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch users",
      },
      { status: 500 },
    );
  }
}
