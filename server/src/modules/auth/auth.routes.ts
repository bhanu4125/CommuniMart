import { Router } from 'express';
import { AuthController } from './auth.controller';
import { verifyGateCode } from './verifyCode';
import { authenticate } from '../../middleware/auth';
import { authLimiter } from '../../middleware/rateLimiter';

const router = Router();

router.post('/register', authLimiter, AuthController.register);
router.post('/verify-invite-code', authLimiter, verifyGateCode);
router.post('/login', authLimiter, AuthController.login);
router.post('/admin-login', authLimiter, AuthController.adminLogin);
router.post('/resident-login', authLimiter, AuthController.residentLogin);
router.post('/demo-login', AuthController.demoLogin);
router.post('/refresh', authLimiter, AuthController.refresh);
router.post('/password/forgot', authLimiter, AuthController.requestPasswordReset);
router.post('/password/reset', authLimiter, AuthController.resetPassword);
router.post('/logout', authenticate, AuthController.logout);
router.get('/me', authenticate, AuthController.me);
router.get('/profile', authenticate, AuthController.getProfile);
router.put('/profile', authenticate, AuthController.updateProfile);
router.patch('/profile/address', authenticate, AuthController.updateAddress);

export default router;
