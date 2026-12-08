import { z } from 'zod';

const listingModeSchema = z.enum(['sell', 'rent', 'giveaway']);
export const categorySchema = z.enum([
  'Fresh Home Bakes & Meals',
  'Pre-loved Electronics',
  'Home & Furniture',
  'Kids & Toys',
  'Skill Exchange & Services',
  'Garden & Plants',
  'Books & Hobbies',
  'Tools & Utilities'
]);
export const conditionSchema = z.enum(['Brand New', 'Like New', 'Good', 'Fair']);
const handoverOptionSchema = z.enum([
  'Doorstep Delivery',
  'Club House / Security Gate Drop-box',
  'Direct Pickup from Seller Flat'
]);
const imageUrlSchema = z
  .string()
  .max(2048)
  .url()
  .refine((value) => new URL(value).protocol === 'https:', 'Listing images must use HTTPS');

const productFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(5000),
  category: categorySchema,
  listingMode: listingModeSchema,
  price: z.coerce.number().finite().min(0).max(100000000),
  rentDuration: z.enum(['hour', 'day', 'week']).optional(),
  rentDeposit: z.coerce.number().finite().min(0).max(100000000).optional(),
  condition: conditionSchema.optional(),
  images: z.array(imageUrlSchema).max(10).optional(),
  handoverOptions: z.array(handoverOptionSchema).min(1).max(3).optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(20).optional(),
  status: z.enum(['draft', 'active', 'sold', 'archived']).optional()
};

export const createProductSchema = z.object(productFields).strict();
export const updateProductSchema = z
  .object(productFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one listing field is required');
