import { z } from 'zod';
import { Order } from '../../models/Order';
import { Review } from '../../models/Review';

export const createReviewSchema = z.object({
  orderId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid orderId'),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional().default(''),
  badgesAwarded: z.array(z.string().trim().max(60)).max(5).optional().default([])
});

export class ReviewService {
  static async createVerifiedReview(buyerId: string, input: z.infer<typeof createReviewSchema>) {
    const order = await Order.findById(input.orderId);
    if (!order) throw new Error('Order not found');
    if (order.buyer.toString() !== buyerId) {
      throw new Error('Only the verified buyer can review this order');
    }
    if (order.status !== 'Completed') {
      throw new Error('Reviews can only be submitted after order completion');
    }

    const existing = await Review.findOne({ order: order._id });
    if (existing) {
      throw new Error('A review has already been submitted for this order');
    }

    return Review.create({
      order: order._id,
      product: order.product,
      seller: order.seller,
      buyer: buyerId,
      rating: input.rating,
      comment: input.comment,
      badgesAwarded: input.badgesAwarded,
      verifiedPurchase: true
    });
  }

  static async listByProduct(productId: string) {
    return Review.find({ product: productId })
      .populate('buyer', 'name avatar block')
      .sort({ createdAt: -1 })
      .lean();
  }

  static async listBySeller(sellerId: string) {
    return Review.find({ seller: sellerId })
      .populate('buyer', 'name avatar block')
      .populate('product', 'title')
      .sort({ createdAt: -1 })
      .lean();
  }
}
