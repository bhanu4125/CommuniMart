import mongoose, { Document, Schema } from 'mongoose';

export type NotificationType = 'message' | 'order' | 'offer' | 'system';

export interface INotificationDocument extends Document {
  recipient: mongoose.Types.ObjectId;
  actor?: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  resourceType?: 'product' | 'order' | 'offer' | 'chat';
  resourceId?: mongoose.Types.ObjectId;
  readAt?: Date;
}

const NotificationSchema = new Schema<INotificationDocument>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    actor: { type: Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: ['message', 'order', 'offer', 'system'], required: true },
    title: { type: String, required: true, maxlength: 120 },
    body: { type: String, required: true, maxlength: 300 },
    resourceType: { type: String, enum: ['product', 'order', 'offer', 'chat'] },
    resourceId: { type: Schema.Types.ObjectId },
    readAt: { type: Date }
  },
  { timestamps: true }
);

NotificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });

export const Notification = mongoose.model<INotificationDocument>(
  'Notification',
  NotificationSchema
);
