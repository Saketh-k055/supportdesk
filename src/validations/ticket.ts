import { z } from "zod";

export const createTicketSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "Title must contain at least 5 characters")
      .max(150, "Title cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .min(10, "Description must contain at least 10 characters")
      .max(5000, "Description cannot exceed 5000 characters"),

    categoryId: z.string().min(1, "Please select a category"),

    priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  })
  .strict();

export const ticketListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),

  search: z.string().trim().max(100).default(""),

  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CANCELLED"]).optional(),

  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),

  assignedToId: z.string().optional(),
});

// Validate ticket status updates
export const updateTicketStatusSchema = z
  .object({
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CANCELLED"]),
  })
  .strict();
// Validate ticket comments
export const createCommentSchema = z
  .object({
    message: z
      .string()
      .trim()
      .min(1, "Comment cannot be empty")
      .max(3000, "Comment cannot exceed 3000 characters"),
  })
  .strict();
// Validate ticket assignment
export const assignTicketSchema = z
  .object({
    assignedToId: z.string().min(1).nullable(),
  })
  .strict();

export const updateTicketSchema = z
  .object({
    title: z.string().trim().min(5).max(150),
    description: z.string().trim().min(10).max(5000),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  })
  .strict();
export type AssignTicketInput = z.infer<typeof assignTicketSchema>;

export type TicketListQuery = z.infer<typeof ticketListQuerySchema>;

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
