import { Router } from 'express';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';
import { OfferController } from './offer.controller';

const router = Router();

router.use(authenticate);
router.get('/', OfferController.list);
router.post('/', requireVerifiedResident, OfferController.create);
router.patch('/:id/respond', requireVerifiedResident, OfferController.respond);

export default router;
