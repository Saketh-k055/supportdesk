import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export async function getCurrentUser() {
  // 1. Read cookies from the incoming request
  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  // 2. Check whether the cookie exists
  if (!token) {
    return null;
  }

  // 3. Verify JWT
  const userId = await verifySessionToken(token);

  if (!userId) {
    return null;
  }

  // 4. Fetch the user from PostgreSQL
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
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
  if (!user || !user.isActive) {
    return null;
  }
  // Remove isActive from the returned object
  const { isActive, ...currentUser } = user;

  // Return authenticated user details
  return currentUser;
}
