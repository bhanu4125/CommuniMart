import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { Product } from '../models/Product';
import { recalculateCachedRatings, Review } from '../models/Review';
import { User } from '../models/User';

describe('Cached Seller & Product Rating Hooks', () => {
  const originalAggregate = Review.aggregate;
  const originalUserUpdate = User.findByIdAndUpdate;
  const originalProductUpdate = Product.findByIdAndUpdate;

  afterEach(() => {
    Review.aggregate = originalAggregate;
    User.findByIdAndUpdate = originalUserUpdate;
    Product.findByIdAndUpdate = originalProductUpdate;
  });

  it('recalculates and caches rounded average ratings on User and Product', async () => {
    let userSet: any;
    let productSet: any;
    let callIdx = 0;

    (Review as any).aggregate = async () => {
      callIdx += 1;
      return callIdx === 1
        ? [{ _id: 's1', avgRating: 4.6666, count: 3 }]
        : [{ _id: 'p1', avgRating: 4.5, count: 2 }];
    };
    (User as any).findByIdAndUpdate = async (_id: any, update: any) => {
      userSet = update.$set;
      return {};
    };
    (Product as any).findByIdAndUpdate = async (_id: any, update: any) => {
      productSet = update.$set;
      return {};
    };

    await recalculateCachedRatings(
      new mongoose.Types.ObjectId().toString(),
      new mongoose.Types.ObjectId().toString()
    );

    assert.deepStrictEqual(userSet, { rating: 4.67, ratingCount: 3 });
    assert.deepStrictEqual(productSet, { averageRating: 4.5, reviewCount: 2 });
  });
});
