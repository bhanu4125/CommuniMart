import { Router } from 'express';
import { ChatController } from './chat.controller';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/blocks', ChatController.listBlockedUsers);
router.post('/blocks/:userId', ChatController.blockUser);
router.delete('/blocks/:userId', ChatController.unblockUser);
router.get('/conversations', ChatController.getConversations);
router.get('/quick-replies', ChatController.getQuickReplyTemplates);
router.post('/quick-inquiry', requireVerifiedResident, ChatController.sendQuickInquiry);
router.get('/messages/:contactId', ChatController.getMessages);
router.post('/messages', requireVerifiedResident, ChatController.sendMessage);

export default router;
