import { Document, Schema, Types, model } from 'mongoose';

export interface ICartItem {
  product: Types.ObjectId;
  quantity: number;
  unitPriceSnapshot: number;
  handoverOption?: string;
  addedAt: Date;
}

export interface ICartDocument extends Document {
  user: Types.ObjectId;
  communityId?: Types.ObjectId;
  items: ICartItem[];
  subtotal: number;
  currency: string;
  recalculateSubtotal(): number;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, max: 50, default: 1 },
    unitPriceSnapshot: { type: Number, required: true, min: 0 },
    handoverOption: { type: String, trim: true },
    addedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const CartSchema = new Schema<ICartDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    communityId: { type: Schema.Types.ObjectId, ref: 'Community' },
    items: { type: [CartItemSchema], default: [] },
    subtotal: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'INR', uppercase: true }
  },
  { timestamps: true }
);

CartSchema.index({ user: 1, communityId: 1 }, { unique: true });

CartSchema.methods.recalculateSubtotal = function (): number {
  const total = (this.items || []).reduce(
    (sum: number, item: ICartItem) => sum + item.unitPriceSnapshot * item.quantity,
    0
  );
  this.subtotal = total;
  return total;
};

export const Cart = model<ICartDocument>('Cart', CartSchema);
