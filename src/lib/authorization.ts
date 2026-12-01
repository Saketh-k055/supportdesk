import { getCurrentUser } from "@/lib/auth";

export async function requireAdmin() {
  // 1. Identify the logged-in user
  const user = await getCurrentUser();

  // 2. Check authentication
  if (!user) {
    return {
      authorized: false as const,
      status: 401 as const,
      message: "Authentication required",
    };
  }

  // 3. Check authorization
  if (user.role !== "ADMIN") {
    return {
      authorized: false as const,
      status: 403 as const,
      message: "Admin access required",
    };
  }

  // 4. Allow Admin
  return {
    authorized: true as const,
    user,
  };
}
