import { Notification, NotificationType } from '../../models/Notification';

export class NotificationService {
  static async create(input: {
    recipient: string;
    actor?: string;
    type: NotificationType;
    title: string;
    body: string;
    resourceType?: 'product' | 'order' | 'offer' | 'chat';
    resourceId?: string;
  }): Promise<void> {
    if (input.recipient === input.actor) return;
    await Notification.create(input);
  }

  static async listForUser(userId: string) {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipient: userId })
        .populate('actor', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Notification.countDocuments({ recipient: userId, readAt: null })
    ]);
    return { notifications, unreadCount };
  }

  static async getUnreadCount(userId: string): Promise<number> {
    return Notification.countDocuments({ recipient: userId, readAt: null });
  }

  static async markRead(userId: string, notificationId: string) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { $set: { readAt: new Date() } },
      { new: true }
    );
    if (!notification) throw new Error('Notification not found');
    return notification;
  }

  static async markAllRead(userId: string): Promise<void> {
    await Notification.updateMany(
      { recipient: userId, readAt: null },
      { $set: { readAt: new Date() } }
    );
  }
}
