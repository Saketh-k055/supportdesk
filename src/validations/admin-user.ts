import { z } from "zod";

// Validate Admin user list filters
export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(100),

  search: z.string().trim().max(100).default(""),

  role: z.enum(["ADMIN", "USER"]).optional(),

  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

// Validate account activation/deactivation
export const updateUserStatusSchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export type AdminUsersQuery = z.infer<typeof adminUsersQuerySchema>;
