import { Router } from 'express';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';
import { ReviewController } from './review.controller';

const router = Router();

router.get('/product/:productId', ReviewController.getProductReviews);
router.get('/seller/:sellerId', ReviewController.getSellerReviews);
router.post('/', authenticate, requireVerifiedResident, ReviewController.create);

export default router;
