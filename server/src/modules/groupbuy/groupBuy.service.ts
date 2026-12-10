import { z } from 'zod';
import { GroupBuy } from '../../models/GroupBuy';
import { Product } from '../../models/Product';

export const createGroupBuySchema = z.object({
  productId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid productId'),
  title: z.string().trim().min(3).max(120),
  targetUnits: z.number().int().min(2).max(500),
  tiers: z
    .array(
      z.object({
        minUnits: z.number().int().min(2),
        discountPercent: z.number().min(1).max(70)
      })
    )
    .optional()
    .default([]),
  expiresAt: z.coerce.date()
});

export const joinGroupBuySchema = z.object({
  units: z.number().int().min(1).max(25).default(1)
});

export class GroupBuyService {
  static async listPools(communityId?: string) {
    const filter: Record<string, unknown> = {
      status: { $in: ['open', 'unlocked'] },
      expiresAt: { $gt: new Date() }
    };
    if (communityId) filter.communityId = communityId;

    return GroupBuy.find(filter)
      .populate('product', 'title price images category')
      .populate('seller', 'name block flatNumber hideFlatNumber')
      .sort({ createdAt: -1 })
      .lean();
  }

  static async createPool(sellerId: string, input: z.infer<typeof createGroupBuySchema>) {
    const product = await Product.findOne({ _id: input.productId, deletedAt: null });
    if (!product) throw new Error('Product not found');
    if (product.seller.toString() !== sellerId) {
      throw new Error('Only the listing owner can start a group-buy pool');
    }

    return GroupBuy.create({
      product: product._id,
      seller: sellerId,
      communityId: (product as any).communityId,
      title: input.title,
      basePrice: product.price,
      targetUnits: input.targetUnits,
      tiers: input.tiers,
      expiresAt: input.expiresAt
    });
  }

  static async joinPool(userId: string, poolId: string, units = 1) {
    const pool = await GroupBuy.findOneAndUpdate(
      {
        _id: poolId,
        status: { $in: ['open', 'unlocked'] },
        expiresAt: { $gt: new Date() }
      },
      {
        $inc: { currentUnits: units },
        $push: { participants: { user: userId, units, joinedAt: new Date() } }
      },
      { new: true }
    );

    if (!pool) {
      throw new Error('Group-buy pool is closed or expired');
    }

    if (pool.currentUnits >= pool.targetUnits && pool.status === 'open') {
      pool.status = 'unlocked';
      await pool.save();
    }

    return pool;
  }
}
