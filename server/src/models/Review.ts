import { Document, Schema, Types, model } from 'mongoose';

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

export const Review = model<IReviewDocument>('Review', ReviewSchema);
