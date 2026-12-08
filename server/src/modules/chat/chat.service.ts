import { Message } from '../../models/Message';
import { User } from '../../models/User';
import mongoose from 'mongoose';
import { z } from 'zod';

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
  static async getConversations(userId: string) {
    const userObjectId = new mongoose.Types.ObjectId(userId);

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
      .select('name avatar block flatNumber hideFlatNumber rating role badges')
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

      return {
        contact,
        lastMessage: m.lastMessage
      };
    });

    return conversations.filter((c) => c.contact);
  }

  static async getMessages(userId: string, contactId: string, productId?: string) {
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

    const message = await Message.create({
      sender: parsed.data.senderId,
      recipient: parsed.data.recipientId,
      text: parsed.data.text,
      product: parsed.data.productId || undefined,
      order: parsed.data.orderId || undefined,
      isQuickReply: parsed.data.isQuickReply || false
    });

    return Message.findById(message._id)
      .populate('sender', 'name avatar block hideFlatNumber')
      .populate('recipient', 'name avatar block hideFlatNumber')
      .populate('product', 'title price images listingMode');
  }
}
