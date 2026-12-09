import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  phone: z.string().trim().min(10, 'Phone number must be at least 10 digits').max(16),
  phase: z.string().trim().optional().default('Phase 1 - Green Meadows'),
  block: z.string().trim().min(1, 'Block or Tower is required'),
  flatNumber: z.string().trim().min(1, 'Flat or Villa number is required'),
  hideFlatNumber: z.boolean().optional().default(false),
  verificationCode: z.string().trim().optional(),
  role: z.enum(['resident', 'verified_seller']).optional().default('resident'),
  upiId: z.string().trim().optional()
});

export type RegisterInput = z.infer<typeof registerSchema>;
