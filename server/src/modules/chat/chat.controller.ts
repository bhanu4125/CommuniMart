import { Response } from 'express';
import { BlockedConversationError, ChatService } from './chat.service';
import { AuthRequest } from '../../middleware/auth';
import { Product } from '../../models/Product';

export const QUICK_INQUIRY_TEMPLATES = [
  'Is this still available?',
  'Can I inspect this today?',
  'Can we do Clubhouse / Gate 1 drop-box handover?',
  'Left it at Gate 2 security',
  'Is pickup available this evening?'
] as const;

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

  static async getQuickReplyTemplates(_req: AuthRequest, res: Response): Promise<void> {
    res.json({ success: true, data: QUICK_INQUIRY_TEMPLATES });
  }

  static async sendQuickInquiry(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const { productId, templateIndex, text } = req.body || {};
      if (!productId || typeof productId !== 'string') {
        res.status(400).json({ success: false, message: 'productId is required' });
        return;
      }

      const product = await Product.findOne({ _id: productId, deletedAt: null }).select('seller');
      if (!product) {
        res.status(404).json({ success: false, message: 'Product not found' });
        return;
      }

      const selectedText =
        typeof templateIndex === 'number' && QUICK_INQUIRY_TEMPLATES[templateIndex]
          ? QUICK_INQUIRY_TEMPLATES[templateIndex]
          : typeof text === 'string' && text.trim()
            ? text.trim()
            : QUICK_INQUIRY_TEMPLATES[0];

      const message = await ChatService.sendMessage({
        senderId: req.user._id.toString(),
        recipientId: product.seller.toString(),
        text: selectedText,
        productId: product._id.toString(),
        isQuickReply: true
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
