import { Router } from 'express';
import { NoticeController } from './notice.controller';
import { authenticate, requireVerifiedResident } from '../../middleware/auth';

const router = Router();

router.get('/', NoticeController.list);
router.get('/banners', NoticeController.listBanners);
router.post('/', authenticate, requireVerifiedResident, NoticeController.create);
router.patch('/:id/resolve', authenticate, requireVerifiedResident, NoticeController.toggleResolve);

export default router;
