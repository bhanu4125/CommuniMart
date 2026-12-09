import mongoose, { Schema, Document } from 'mongoose';
import { IOrder } from '../types';

export type DeliveryMode = 'doorstep' | 'main_gate_pickup' | 'seller_flat_pickup';
export type DeliverySlot = 'morning' | 'evening';

export const resolveDeliveryMode = (handoverOption: string): DeliveryMode => {
  if (handoverOption === 'Doorstep Delivery') return 'doorstep';
  if (handoverOption === 'Club House / Security Gate Drop-box') return 'main_gate_pickup';
  return 'seller_flat_pickup';
};

export interface IOrderDocument
  extends Omit<IOrder, '_id' | 'product' | 'buyer' | 'seller' | 'offer'>, Document {
  product: mongoose.Types.ObjectId;
  buyer: mongoose.Types.ObjectId;
  seller: mongoose.Types.ObjectId;
  offer?: mongoose.Types.ObjectId;
  communityId?: mongoose.Types.ObjectId;
  quantity: number;
  deliveryMode: DeliveryMode;
  deliverySlot: DeliverySlot;
  gatePassCode?: string;
}

const OrderSchema = new Schema<IOrderDocument>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    buyer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    offer: { type: Schema.Types.ObjectId, ref: 'Offer' },
    status: {
      type: String,
      enum: ['Requested', 'Accepted by Neighbor', 'Ready for Handover', 'Completed', 'Cancelled'],
      default: 'Requested'
    },
    paymentMethod: {
      type: String,
      enum: ['direct_upi', 'cash_on_handover', 'society_escrow'],
      required: true
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'verified'],
      default: 'pending'
    },
    handoverOption: {
      type: String,
      enum: [
        'Doorstep Delivery',
        'Club House / Security Gate Drop-box',
        'Direct Pickup from Seller Flat'
      ],
      required: true
    },
    deliveryMode: {
      type: String,
      enum: ['doorstep', 'main_gate_pickup', 'seller_flat_pickup'],
      default: 'doorstep'
    },
    deliverySlot: {
      type: String,
      enum: ['morning', 'evening'],
      default: 'evening'
    },
    quantity: { type: Number, default: 1, min: 1 },
    communityId: { type: Schema.Types.ObjectId, ref: 'Community', index: true },
    gatePassCode: { type: String, trim: true },
    handoverNote: { type: String, default: '' },
    totalAmount: { type: Number, required: true },
    upiReference: { type: String },
    requestedDates: {
      startDate: { type: Date },
      endDate: { type: Date }
    },
    review: {
      rating: { type: Number },
      comment: { type: String },
      badgesAwarded: { type: [String], default: [] },
      createdAt: { type: Date }
    },
    timeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String }
      }
    ]
  },
  { timestamps: true }
);

OrderSchema.index({ buyer: 1, createdAt: -1 });
OrderSchema.index({ seller: 1, createdAt: -1 });
OrderSchema.index({ status: 1 });

export const Order = mongoose.model<IOrderDocument>('Order', OrderSchema);
