import { z } from "zod";

// Validation when creating a category
export const createCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must contain at least 2 characters")
      .max(50, "Category name cannot exceed 50 characters"),

    description: z
      .string()
      .trim()
      .max(250, "Description cannot exceed 250 characters")
      .optional()
      .transform((value) => value || null),
  })
  .strict();

// Validation when updating a category
export const updateCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must contain at least 2 characters")
      .max(50, "Category name cannot exceed 50 characters")
      .optional(),

    description: z
      .string()
      .trim()
      .max(250, "Description cannot exceed 250 characters")
      .nullable()
      .optional()
      .transform((value) => (value === "" ? null : value)),

    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined ||
      data.isActive !== undefined,
    {
      message: "At least one field must be provided",
    },
  );
