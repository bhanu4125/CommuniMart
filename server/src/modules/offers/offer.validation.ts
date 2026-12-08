import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
const amountSchema = z.coerce.number().finite().min(0.01).max(100000000);
const messageSchema = z.string().trim().max(300).optional();

export const createOfferSchema = z
  .object({
    productId: objectIdSchema,
    amount: amountSchema,
    message: messageSchema
  })
  .strict();

export const offerResponseSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('counter'), amount: amountSchema, message: messageSchema }).strict(),
  z
    .object({
      action: z.enum(['accept', 'reject', 'withdraw']),
      message: messageSchema
    })
    .strict()
]);
