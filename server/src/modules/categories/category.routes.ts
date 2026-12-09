import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorizeRoles } from '../../middleware/rbac';
import { CategoryController } from './category.controller';

const router = Router();

router.get('/', CategoryController.listActive);
router.use(authenticate, authorizeRoles('committee_admin'));
router.get('/admin/all', CategoryController.listAll);
router.post('/', CategoryController.create);
router.patch('/:id', CategoryController.update);
router.delete('/:id', CategoryController.deactivate);

export default router;
