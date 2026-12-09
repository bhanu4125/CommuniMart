import mongoose, { Document, Schema } from 'mongoose';

export interface IRefreshSessionDocument extends Document {
  user: mongoose.Types.ObjectId;
  currentTokenHash: string;
  usedTokenHashes: string[];
  tokenVersion: number;
  expiresAt: Date;
  revokedAt?: Date;
}

const RefreshSessionSchema = new Schema<IRefreshSessionDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    currentTokenHash: { type: String, required: true, unique: true },
    usedTokenHashes: { type: [String], default: [] },
    tokenVersion: { type: Number, required: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date }
  },
  { timestamps: true }
);

RefreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
RefreshSessionSchema.index({ usedTokenHashes: 1 });

export const RefreshSession = mongoose.model<IRefreshSessionDocument>(
  'RefreshSession',
  RefreshSessionSchema
);
