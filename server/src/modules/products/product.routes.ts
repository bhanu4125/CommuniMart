import { Router } from 'express';
import { ProductController } from './product.controller';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';
import { listingImageUpload } from './imageUpload';

const router = Router();

router.get('/', ProductController.list);
router.get('/sellers', ProductController.listNeighborhoodSellers);
router.get('/wishlist', authenticate, ProductController.getWishlist);
router.delete('/wishlist', authenticate, ProductController.clearWishlist);
router.get('/cart', authenticate, ProductController.getCart);
router.get('/recently-viewed', authenticate, ProductController.getRecentlyViewed);
router.post('/:id/viewed', authenticate, ProductController.recordRecentlyViewed);
router.post('/cart/:id', authenticate, requireVerifiedResident, ProductController.addToCart);
router.delete('/cart/:id', authenticate, ProductController.removeFromCart);
router.post(
  '/images',
  authenticate,
  requireVerifiedResident,
  listingImageUpload,
  ProductController.uploadImages
);
router.post(
  '/images/sign',
  authenticate,
  requireVerifiedResident,
  ProductController.getSignedUploadUrl
);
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
router.post(
  '/:id/wishlist',
  authenticate,
  requireVerifiedResident,
  ProductController.toggleWishlist
);

export default router;
