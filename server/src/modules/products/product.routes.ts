import { Router } from 'express';
import { ProductController } from './product.controller';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';

const router = Router();

router.get('/', ProductController.list);
router.get('/wishlist', authenticate, ProductController.getWishlist);
router.get('/:id', ProductController.getById);
router.post('/', authenticate, requireVerifiedResident, ProductController.create);
router.put('/:id', authenticate, requireVerifiedResident, ProductController.update);
router.delete('/:id', authenticate, requireVerifiedResident, ProductController.delete);
router.patch(
  '/:id/toggle-availability',
  authenticate,
  requireVerifiedResident,
  ProductController.toggleAvailability
);
router.patch(
  '/:id/wishlist',
  authenticate,
  requireVerifiedResident,
  ProductController.toggleWishlist
);

export default router;
