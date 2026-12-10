import { Document, Schema, Types, model } from 'mongoose';

export interface IGroupBuyTier {
  minUnits: number;
  discountPercent: number;
}

export interface IGroupBuyParticipant {
  user: Types.ObjectId;
  units: number;
  joinedAt: Date;
}

export interface IGroupBuyDocument extends Document {
  product: Types.ObjectId;
  seller: Types.ObjectId;
  communityId?: Types.ObjectId;
  title: string;
  basePrice: number;
  targetUnits: number;
  currentUnits: number;
  tiers: IGroupBuyTier[];
  participants: IGroupBuyParticipant[];
  status: 'open' | 'unlocked' | 'closed' | 'expired';
  expiresAt: Date;
  unlockedTierDiscount(): number;
}

const GroupBuyTierSchema = new Schema<IGroupBuyTier>(
  {
    minUnits: { type: Number, required: true, min: 2 },
    discountPercent: { type: Number, required: true, min: 1, max: 70 }
  },
  { _id: false }
);

const GroupBuyParticipantSchema = new Schema<IGroupBuyParticipant>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    units: { type: Number, required: true, min: 1, max: 25 },
    joinedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const GroupBuySchema = new Schema<IGroupBuyDocument>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    communityId: { type: Schema.Types.ObjectId, ref: 'Community', index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    basePrice: { type: Number, required: true, min: 1 },
    targetUnits: { type: Number, required: true, min: 2 },
    currentUnits: { type: Number, default: 0, min: 0 },
    tiers: { type: [GroupBuyTierSchema], default: [] },
    participants: { type: [GroupBuyParticipantSchema], default: [] },
    status: {
      type: String,
      enum: ['open', 'unlocked', 'closed', 'expired'],
      default: 'open'
    },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: true }
);

GroupBuySchema.index({ communityId: 1, status: 1, expiresAt: 1 });

GroupBuySchema.methods.unlockedTierDiscount = function (): number {
  const qualifying = (this.tiers || [])
    .filter((t: IGroupBuyTier) => this.currentUnits >= t.minUnits)
    .sort((a: IGroupBuyTier, b: IGroupBuyTier) => b.discountPercent - a.discountPercent);
  return qualifying[0]?.discountPercent ?? 0;
};

export const GroupBuy = model<IGroupBuyDocument>('GroupBuy', GroupBuySchema);
