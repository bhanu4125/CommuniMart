import { Document, Schema, Types, model } from 'mongoose';

export interface ICategoryDocument extends Document {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  communityId?: Types.ObjectId;
  active: boolean;
  sortOrder: number;
}

const CategorySchema = new Schema<ICategoryDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 240, default: '' },
    icon: { type: String, trim: true, default: 'Tag' },
    communityId: { type: Schema.Types.ObjectId, ref: 'Community', index: true },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

CategorySchema.index({ active: 1, sortOrder: 1, name: 1 });

export const Category = model<ICategoryDocument>('Category', CategorySchema);
