import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Order } from '../models/Order';
import { Review } from '../models/Review';
import { ReviewService } from '../modules/reviews/review.service';

describe('Verified-Buyer Rating & Review Endpoints', () => {
  const originalOrderFindById = Order.findById;
  const originalReviewFindOne = Review.findOne;
  const originalReviewCreate = Review.create;

  afterEach(() => {
    Order.findById = originalOrderFindById;
    Review.findOne = originalReviewFindOne;
    Review.create = originalReviewCreate;
  });

  it('creates a verified review for completed buyer orders and rejects uncompleted ones', async () => {
    (Order as any).findById = async () => ({
      _id: '507f1f77bcf86cd799439081',
      product: 'prod-rev-1',
      seller: 'seller-rev-1',
      buyer: 'buyer-rev-1',
      status: 'Requested'
    });

    await assert.rejects(
      () =>
        ReviewService.createVerifiedReview('buyer-rev-1', {
          orderId: '507f1f77bcf86cd799439081',
          rating: 5,
          comment: 'Too early',
          badgesAwarded: []
        }),
      /after order completion/
    );

    (Order as any).findById = async () => ({
      _id: '507f1f77bcf86cd799439081',
      product: 'prod-rev-1',
      seller: 'seller-rev-1',
      buyer: 'buyer-rev-1',
      status: 'Completed'
    });
    (Review as any).findOne = async () => null;
    (Review as any).create = async (doc: any) => ({ _id: 'rev-1', ...doc });

    const created = await ReviewService.createVerifiedReview('buyer-rev-1', {
      orderId: '507f1f77bcf86cd799439081',
      rating: 5,
      comment: 'Warm sourdough right on time!',
      badgesAwarded: ['Trusted Baker']
    });

    assert.strictEqual(created.verifiedPurchase, true);
    assert.strictEqual(created.rating, 5);
  });
});
