import { Router } from 'express';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';
import { GroupBuyController } from './groupBuy.controller';

const router = Router();

router.get('/', GroupBuyController.list);
router.get('/:id/pricing', GroupBuyController.getPricing);
router.post('/', authenticate, requireVerifiedResident, GroupBuyController.create);
router.post('/:id/join', authenticate, requireVerifiedResident, GroupBuyController.join);

export default router;
