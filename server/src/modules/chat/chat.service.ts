import { Message } from '../../models/Message';
import { User } from '../../models/User';
import mongoose from 'mongoose';
import { z } from 'zod';
import { NotificationService } from '../notifications/notification.service';
import { logger } from '../../utils/logger';

export class BlockedConversationError extends Error {}

const isBlockedBetween = async (userId: string, contactId: string): Promise<boolean> => {
  return Boolean(
    await User.exists({
      $or: [
        { _id: userId, blockedUsers: contactId },
        { _id: contactId, blockedUsers: userId }
      ]
    })
  );
};

export const messageSchema = z
  .object({
    senderId: z.string().regex(/^[a-f\d]{24}$/i),
    recipientId: z.string().regex(/^[a-f\d]{24}$/i),
    text: z.string().trim().min(1).max(2000),
    productId: z
      .string()
      .regex(/^[a-f\d]{24}$/i)
      .optional(),
    orderId: z
      .string()
      .regex(/^[a-f\d]{24}$/i)
      .optional(),
    isQuickReply: z.boolean().optional()
  })
  .strict();

export class ChatService {
  static async assertConversationAllowed(userId: string, contactId: string): Promise<void> {
    if (await isBlockedBetween(userId, contactId)) {
      throw new BlockedConversationError('Messaging is unavailable for this resident');
    }
  }

  static async getConversations(userId: string) {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const user = await User.findById(userId).select('blockedUsers');
    if (!user) throw new Error('User not found');
    const blockedIds = new Set(user.blockedUsers.map((id) => id.toString()));

    // Aggregate latest message for each distinct conversation
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: userObjectId }, { recipient: userObjectId }]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $gt: ['$sender', '$recipient'] },
              { sender: '$sender', recipient: '$recipient' },
              { sender: '$recipient', recipient: '$sender' }
            ]
          },
          lastMessage: { $first: '$$ROOT' }
        }
      },
      {
        $sort: { 'lastMessage.createdAt': -1 }
      }
    ]);

    const contactIds = messages.map((m) => {
      const isSender = m.lastMessage.sender.toString() === userId;
      return isSender ? m.lastMessage.recipient : m.lastMessage.sender;
    });

    const contacts = await User.find({ _id: { $in: contactIds } })
      .select('name avatar block flatNumber hideFlatNumber rating role badges blockedUsers')
      .lean();

    const contactMap = new Map(
      contacts.map((contact) => [
        contact._id.toString(),
        contact.hideFlatNumber ? { ...contact, flatNumber: 'Masked for Privacy' } : contact
      ])
    );

    const conversations = messages.map((m) => {
      const isSender = m.lastMessage.sender.toString() === userId;
      const contactId = isSender
        ? m.lastMessage.recipient.toString()
        : m.lastMessage.sender.toString();
      const contact = contactMap.get(contactId);

      const blocked =
        blockedIds.has(contactId) || contact?.blockedUsers?.some((id) => id.toString() === userId);
      return {
        contact,
        lastMessage: m.lastMessage,
        blocked
      };
    });

    return conversations.filter((conversation) => conversation.contact && !conversation.blocked);
  }

  static async getMessages(userId: string, contactId: string, productId?: string) {
    await this.assertConversationAllowed(userId, contactId);

    const query: any = {
      $or: [
        { sender: userId, recipient: contactId },
        { sender: contactId, recipient: userId }
      ]
    };

    if (productId) {
      query.product = productId;
    }

    const messages = await Message.find(query)
      .populate('sender', 'name avatar block hideFlatNumber')
      .populate('recipient', 'name avatar block hideFlatNumber')
      .populate('product', 'title price images listingMode')
      .sort({ createdAt: 1 });

    // Mark as read
    const unreadQuery: any = { sender: contactId, recipient: userId, read: false };
    if (productId) {
      unreadQuery.product = productId;
    }

    await Message.updateMany(unreadQuery, { $set: { read: true } });

    return messages;
  }

  static async sendMessage(data: {
    senderId: string;
    recipientId: string;
    text: string;
    productId?: string;
    orderId?: string;
    isQuickReply?: boolean;
  }) {
    const parsed = messageSchema.safeParse(data);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    if (parsed.data.recipientId === parsed.data.senderId) {
      throw new Error('You cannot send a message to yourself');
    }
    if (!(await User.exists({ _id: parsed.data.recipientId }))) {
      throw new Error('Recipient not found');
    }
    await this.assertConversationAllowed(parsed.data.senderId, parsed.data.recipientId);

    const message = await Message.create({
      sender: parsed.data.senderId,
      recipient: parsed.data.recipientId,
      text: parsed.data.text,
      product: parsed.data.productId || undefined,
      order: parsed.data.orderId || undefined,
      isQuickReply: parsed.data.isQuickReply || false
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name avatar block hideFlatNumber')
      .populate('recipient', 'name avatar block hideFlatNumber')
      .populate('product', 'title price images listingMode');
    try {
      await NotificationService.create({
        recipient: parsed.data.recipientId,
        actor: parsed.data.senderId,
        type: 'message',
        title: 'New neighbor message',
        body: parsed.data.text.slice(0, 300),
        resourceType: 'chat',
        resourceId: message._id.toString()
      });
    } catch (error) {
      logger.error('notification_create_failed', {
        type: 'message',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
    return populatedMessage;
  }

  static async listBlockedUsers(userId: string) {
    const user = await User.findById(userId).populate(
      'blockedUsers',
      'name avatar block flatNumber hideFlatNumber'
    );
    if (!user) throw new Error('User not found');
    return user.blockedUsers.map((contact: any) => ({
      ...contact.toObject(),
      flatNumber: contact.hideFlatNumber ? 'Masked for Privacy' : contact.flatNumber
    }));
  }

  static async blockUser(userId: string, contactId: string) {
    if (!mongoose.isValidObjectId(contactId) || contactId === userId) {
      throw new Error('Choose a valid resident to block');
    }
    if (!(await User.exists({ _id: contactId }))) throw new Error('Resident not found');
    await User.findByIdAndUpdate(userId, { $addToSet: { blockedUsers: contactId } });
  }

  static async unblockUser(userId: string, contactId: string) {
    if (!mongoose.isValidObjectId(contactId)) throw new Error('Choose a valid resident');
    await User.findByIdAndUpdate(userId, { $pull: { blockedUsers: contactId } });
  }
}
