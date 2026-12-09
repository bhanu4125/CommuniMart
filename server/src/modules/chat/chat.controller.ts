import { Response } from 'express';
import { BlockedConversationError, ChatService } from './chat.service';
import { AuthRequest } from '../../middleware/auth';

export class ChatController {
  static async getConversations(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const convs = await ChatService.getConversations(req.user._id.toString());
      res.json({ success: true, data: convs });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getMessages(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const messages = await ChatService.getMessages(
        req.user._id.toString(),
        req.params.contactId as string,
        req.query.productId as string
      );
      res.json({ success: true, data: messages });
    } catch (error: any) {
      res
        .status(error instanceof BlockedConversationError ? 403 : 500)
        .json({ success: false, message: error.message });
    }
  }

  static async sendMessage(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const { recipientId, text, productId, orderId, isQuickReply } = req.body;
      const message = await ChatService.sendMessage({
        senderId: req.user._id.toString(),
        recipientId,
        text,
        productId,
        orderId,
        isQuickReply
      });
      res.status(201).json({ success: true, data: message });
    } catch (error: any) {
      const status = error instanceof BlockedConversationError ? 403 : 400;
      res.status(status).json({ success: false, message: error.message });
    }
  }

  static async listBlockedUsers(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const users = await ChatService.listBlockedUsers(req.user._id.toString());
      res.json({ success: true, data: users });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async blockUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      await ChatService.blockUser(req.user._id.toString(), req.params.userId as string);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async unblockUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      await ChatService.unblockUser(req.user._id.toString(), req.params.userId as string);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
