import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { NotificationService } from './notification.service';

export class NotificationController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    try {
      const { notifications, unreadCount } = await NotificationService.listForUser(
        req.user._id.toString()
      );
      res.json({ success: true, unreadCount, data: notifications });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async unreadCount(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    try {
      const unreadCount = await NotificationService.getUnreadCount(req.user._id.toString());
      res.json({ success: true, unreadCount });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async markRead(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    try {
      const notification = await NotificationService.markRead(
        req.user._id.toString(),
        req.params.id as string
      );
      res.json({ success: true, data: notification });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  }

  static async markAllRead(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    try {
      await NotificationService.markAllRead(req.user._id.toString());
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
