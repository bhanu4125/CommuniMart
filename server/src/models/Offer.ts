import mongoose, { Document, Schema } from 'mongoose';

export type OfferStatus =
  'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'expired' | 'fulfilled';

interface IOfferTurn {
  actor: mongoose.Types.ObjectId;
  action: 'offer' | 'counter' | 'accept' | 'reject' | 'withdraw';
  amount: number;
  message?: string;
  createdAt: Date;
}

export interface IOfferDocument extends Document {
  product: mongoose.Types.ObjectId;
  buyer: mongoose.Types.ObjectId;
  seller: mongoose.Types.ObjectId;
  amount: number;
  acceptedAmount?: number;
  status: OfferStatus;
  lastActor: mongoose.Types.ObjectId;
  expiresAt: Date;
  order?: mongoose.Types.ObjectId;
  timeline: IOfferTurn[];
}

const OfferSchema = new Schema<IOfferDocument>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    buyer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0.01 },
    acceptedAmount: { type: Number, min: 0.01 },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn', 'expired', 'fulfilled'],
      default: 'pending'
    },
    lastActor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    expiresAt: { type: Date, required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order' },
    timeline: [
      {
        actor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        action: {
          type: String,
          enum: ['offer', 'counter', 'accept', 'reject', 'withdraw'],
          required: true
        },
        amount: { type: Number, required: true },
        message: { type: String, maxlength: 300 },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

OfferSchema.index(
  { product: 1, buyer: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);
OfferSchema.index({ buyer: 1, updatedAt: -1 });
OfferSchema.index({ seller: 1, updatedAt: -1 });
OfferSchema.index({ status: 1, expiresAt: 1 });

export const Offer = mongoose.model<IOfferDocument>('Offer', OfferSchema);
