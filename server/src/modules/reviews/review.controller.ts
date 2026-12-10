import { Request, Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { createReviewSchema, ReviewService } from './review.service';

export class ReviewController {
  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const parsed = createReviewSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0].message });
        return;
      }
      const review = await ReviewService.createVerifiedReview(req.user._id.toString(), parsed.data);
      res.status(201).json({ success: true, data: review });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getProductReviews(req: Request, res: Response): Promise<void> {
    try {
      const reviews = await ReviewService.listByProduct(req.params.productId as string);
      res.json({ success: true, count: reviews.length, data: reviews });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getSellerReviews(req: Request, res: Response): Promise<void> {
    try {
      const reviews = await ReviewService.listBySeller(req.params.sellerId as string);
      res.json({ success: true, count: reviews.length, data: reviews });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
