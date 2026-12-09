import { z } from 'zod';

const nameSchema = z.string().trim().min(2).max(60);

export const createCategorySchema = z
  .object({
    name: nameSchema,
    sortOrder: z.number().int().min(0).max(10000).optional()
  })
  .strict();

export const updateCategorySchema = z
  .object({
    name: nameSchema.optional(),
    sortOrder: z.number().int().min(0).max(10000).optional(),
    active: z.boolean().optional()
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one category field is required');
