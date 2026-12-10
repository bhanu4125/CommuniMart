import mongoose, { Schema, Document } from 'mongoose';
import { IProduct } from '../types';

export interface IProductDocument
  extends Omit<IProduct, '_id' | 'seller' | 'communityId'>, Document {
  seller: mongoose.Types.ObjectId;
  communityId?: mongoose.Types.ObjectId;
  stock: number;
  lowStockThreshold: number;
  averageRating?: number;
  reviewCount?: number;
  hasSufficientStock(quantity: number): boolean;
}

const ProductSchema = new Schema<IProductDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    listingMode: {
      type: String,
      required: true,
      enum: ['sell', 'rent', 'giveaway']
    },
    price: { type: Number, required: true, min: 0 },
    rentDuration: { type: String, enum: ['hour', 'day', 'week'] },
    rentDeposit: { type: Number, default: 0 },
    condition: {
      type: String,
      enum: ['Brand New', 'Like New', 'Good', 'Fair']
    },
    images: { type: [String], default: [] },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    communityId: { type: Schema.Types.ObjectId, ref: 'Community', index: true },
    stock: { type: Number, default: 1, min: 0 },
    lowStockThreshold: { type: Number, default: 2, min: 0 },
    handoverOptions: {
      type: [String],
      default: [
        'Doorstep Delivery',
        'Club House / Security Gate Drop-box',
        'Direct Pickup from Seller Flat'
      ]
    },
    available: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['draft', 'active', 'sold', 'archived'],
      default: 'active'
    },
    deletedAt: { type: Date, default: null },
    block: { type: String, required: true },
    tags: { type: [String], default: [] },
    views: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

ProductSchema.index({ title: 'text', description: 'text', tags: 'text' });
ProductSchema.index({ category: 1, available: 1 });
ProductSchema.index({ listingMode: 1 });
ProductSchema.index({ block: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ seller: 1, deletedAt: 1, createdAt: -1 });
ProductSchema.index({ communityId: 1, category: 1, available: 1 });
ProductSchema.index({ communityId: 1, category: 1, createdAt: -1 });

ProductSchema.methods.hasSufficientStock = function (quantity: number): boolean {
  return quantity > 0 && this.stock >= quantity && this.available;
};

export const Product = mongoose.model<IProductDocument>('Product', ProductSchema);
