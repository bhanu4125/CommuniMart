import { Document, Schema, Types, model } from 'mongoose';
import { Product } from './Product';
import { User } from './User';

export interface IReviewDocument extends Document {
  order: Types.ObjectId;
  product: Types.ObjectId;
  seller: Types.ObjectId;
  buyer: Types.ObjectId;
  rating: number;
  comment: string;
  badgesAwarded: string[];
  verifiedPurchase: boolean;
}

const ReviewSchema = new Schema<IReviewDocument>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    buyer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 500, default: '' },
    badgesAwarded: { type: [String], default: [] },
    verifiedPurchase: { type: Boolean, default: true }
  },
  { timestamps: true }
);

ReviewSchema.index({ product: 1, createdAt: -1 });
ReviewSchema.index({ seller: 1, createdAt: -1 });

export const recalculateCachedRatings = async (
  sellerId: Types.ObjectId | string,
  productId: Types.ObjectId | string
): Promise<void> => {
  const [sellerStats] = await Review.aggregate([
    { $match: { seller: new Types.ObjectId(sellerId.toString()) } },
    { $group: { _id: '$seller', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  await User.findByIdAndUpdate(sellerId, {
    $set: {
      rating: sellerStats ? Number(sellerStats.avgRating.toFixed(2)) : 5.0,
      ratingCount: sellerStats ? sellerStats.count : 0
    }
  });

  const [productStats] = await Review.aggregate([
    { $match: { product: new Types.ObjectId(productId.toString()) } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  await Product.findByIdAndUpdate(productId, {
    $set: {
      averageRating: productStats ? Number(productStats.avgRating.toFixed(2)) : 0,
      reviewCount: productStats ? productStats.count : 0
    }
  });
};

ReviewSchema.post('save', async function (doc) {
  await recalculateCachedRatings(doc.seller, doc.product);
});

ReviewSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    await recalculateCachedRatings(doc.seller, doc.product);
  }
});

export const Review = model<IReviewDocument>('Review', ReviewSchema);
