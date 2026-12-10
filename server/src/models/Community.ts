import mongoose, { Document, Schema } from 'mongoose';

export interface ITowerConfig {
  name: string;
  code: string;
  totalFloors: number;
  flatPattern: string;
}

export interface ICommunityDocument extends Document {
  name: string;
  slug: string;
  city: string;
  pincode: string;
  inviteCode: string;
  towers: ITowerConfig[];
  adminIds: mongoose.Types.ObjectId[];
  isActive: boolean;
  isValidTowerAndFlat(blockName: string, flatNumber: string): boolean;
}

const TowerConfigSchema = new Schema<ITowerConfig>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    totalFloors: { type: Number, required: true, min: 1, max: 100 },
    flatPattern: { type: String, required: true, default: '^[A-Za-z0-9-]+$' }
  },
  { _id: false }
);

const CommunitySchema = new Schema<ICommunityDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    city: { type: String, required: true, trim: true },
    pincode: {
      type: String,
      required: true,
      match: [/^\d{5,6}$/, 'Pincode must be 5 or 6 digits']
    },
    inviteCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    towers: {
      type: [TowerConfigSchema],
      validate: {
        validator: (arr: ITowerConfig[]) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one tower or villa block must be configured'
      }
    },
    adminIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

CommunitySchema.index({ city: 1, isActive: 1 });

CommunitySchema.methods.isValidTowerAndFlat = function (
  blockName: string,
  flatNumber: string
): boolean {
  const tower = this.towers.find(
    (t: ITowerConfig) =>
      t.name.toLowerCase() === blockName.trim().toLowerCase() ||
      t.code.toLowerCase() === blockName.trim().toLowerCase()
  );

  if (!tower) return false;
  const regex = new RegExp(tower.flatPattern);
  return regex.test(flatNumber.trim());
};

export const Community = mongoose.model<ICommunityDocument>('Community', CommunitySchema);
