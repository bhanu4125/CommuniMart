import { Document, Schema, Types, model } from 'mongoose';

export interface IStorefrontDocument extends Document {
  owner: Types.ObjectId;
  communityId?: Types.ObjectId;
  name: string;
  slug: string;
  tagline: string;
  specialty: string;
  categories: string[];
  block: string;
  isOpen: boolean;
  isVerifiedVendor: boolean;
  isSuspended: boolean;
  upiId?: string;
  rating: number;
  ratingCount: number;
}

const StorefrontSchema = new Schema<IStorefrontDocument>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    communityId: { type: Schema.Types.ObjectId, ref: 'Community', index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, trim: true, maxlength: 160, default: '' },
    specialty: { type: String, trim: true, maxlength: 100, default: 'Home Kitchen & Crafts' },
    categories: { type: [String], default: [] },
    block: { type: String, required: true, trim: true },
    isOpen: { type: Boolean, default: true },
    isVerifiedVendor: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false },
    upiId: { type: String, trim: true },
    rating: { type: Number, default: 5.0, min: 1, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

StorefrontSchema.index({ communityId: 1, isOpen: 1, isSuspended: 1 });
StorefrontSchema.index({ block: 1, isVerifiedVendor: 1 });

export const Storefront = model<IStorefrontDocument>('Storefront', StorefrontSchema);
