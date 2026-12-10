import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .max(128, 'Password must be no more than 128 characters')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[0-9]/, 'Password must include a number');

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  password: passwordSchema,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s()-]{10,18}$/),
  phase: z.string().trim().min(1).max(100).optional(),
  block: z.string().trim().min(1).max(60),
  flatNumber: z.string().trim().min(1).max(30),
  hideFlatNumber: z.boolean().optional(),
  verificationCode: z.string().trim().max(100).optional(),
  upiId: z.string().trim().max(100).optional()
});

const avatarSchema = z
  .string()
  .max(2048)
  .refine(
    (value) =>
      value === '' ||
      (z.string().url().safeParse(value).success && new URL(value).protocol === 'https:'),
    'Avatar URL must use HTTPS'
  );

export const profileSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9\s()-]{10,18}$/)
      .optional(),
    hideFlatNumber: z.boolean().optional(),
    avatar: avatarSchema.optional(),
    upiId: z.string().trim().max(100).optional(),
    bio: z.string().trim().max(300).optional()
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'At least one profile field is required');

export const addressUpdateSchema = z
  .object({
    phase: z.string().trim().min(1).max(100).optional(),
    block: z.string().trim().min(1, 'Block or Tower is required').max(60),
    flatNumber: z.string().trim().min(1, 'Flat or Villa number is required').max(30),
    hideFlatNumber: z.boolean().optional()
  })
  .strict();

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128)
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().email().max(254)
});

export const passwordResetSchema = z.object({
  token: z.string().min(32).max(200),
  password: passwordSchema
});
