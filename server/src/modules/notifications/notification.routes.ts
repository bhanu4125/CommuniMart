import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { NotificationController } from './notification.controller';

const router = Router();

router.use(authenticate);
router.get('/', NotificationController.list);
router.get('/unread-count', NotificationController.unreadCount);
router.patch('/read-all', NotificationController.markAllRead);
router.patch('/:id/read', NotificationController.markRead);

export default router;
