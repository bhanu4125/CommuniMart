import { Router } from 'express';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';
import { CartController } from './cart.controller';

const router = Router();

router.use(authenticate);

router.get('/', CartController.getCart);
router.post('/items', requireVerifiedResident, CartController.addItem);
router.patch('/items/:productId', requireVerifiedResident, CartController.updateQuantity);
router.delete('/items/:productId', CartController.removeItem);

export default router;
