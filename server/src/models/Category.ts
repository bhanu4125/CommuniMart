import { Document, Schema, model } from 'mongoose';

export interface ICategoryDocument extends Document {
  name: string;
  slug: string;
  active: boolean;
  sortOrder: number;
}

const CategorySchema = new Schema<ICategoryDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

CategorySchema.index({ active: 1, sortOrder: 1, name: 1 });

export const Category = model<ICategoryDocument>('Category', CategorySchema);
