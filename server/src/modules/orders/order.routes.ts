import { Router } from 'express';
import { OrderController } from './order.controller';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';

const router = Router();

router.post('/payments/webhook', OrderController.handlePaymentWebhook);

router.use(authenticate);

router.post('/', requireVerifiedResident, OrderController.create);
router.get('/my-orders', OrderController.getMyOrders);
router.get('/:id', OrderController.getById);
router.patch('/:id/status', requireVerifiedResident, OrderController.updateStatus);
router.patch('/:id/pay', requireVerifiedResident, OrderController.confirmPayment);
router.post('/:id/review', requireVerifiedResident, OrderController.submitReview);

export default router;
