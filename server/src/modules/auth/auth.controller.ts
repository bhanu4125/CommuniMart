import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthRequest } from '../../middleware/auth';
import { loginSchema, profileSchema, registerSchema } from './auth.validation';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const input = registerSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ success: false, message: input.error.issues[0].message });
        return;
      }
      const { user, token } = await AuthService.register(input.data);
      res.cookie('token', token, cookieOptions);
      res.status(201).json({
        success: true,
        user,
        token,
        message:
          user?.verificationStatus === 'verified'
            ? 'Registration successful'
            : 'Registration submitted and awaiting neighborhood verification'
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const input = loginSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ success: false, message: input.error.issues[0].message });
        return;
      }
      const { user, token } = await AuthService.login(input.data.email, input.data.password);
      res.cookie('token', token, cookieOptions);
      res.json({ success: true, user, token });
    } catch (error: any) {
      res.status(401).json({ success: false, message: error.message });
    }
  }

  static async adminLogin(req: Request, res: Response): Promise<void> {
    try {
      const input = loginSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ success: false, message: input.error.issues[0].message });
        return;
      }
      const { user, token } = await AuthService.adminLogin(input.data.email, input.data.password);
      res.cookie('token', token, cookieOptions);
      res.json({ success: true, user, token, portal: 'admin' });
    } catch (error: any) {
      res.status(401).json({ success: false, message: error.message });
    }
  }

  static async residentLogin(req: Request, res: Response): Promise<void> {
    try {
      const input = loginSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ success: false, message: input.error.issues[0].message });
        return;
      }
      const { user, token } = await AuthService.residentLogin(
        input.data.email,
        input.data.password
      );
      res.cookie('token', token, cookieOptions);
      res.json({ success: true, user, token, portal: 'resident' });
    } catch (error: any) {
      res.status(401).json({ success: false, message: error.message });
    }
  }

  static async demoLogin(req: Request, res: Response): Promise<void> {
    try {
      const role = req.body.role;
      if (!['resident', 'verified_seller', 'committee_admin'].includes(role)) {
        res.status(400).json({ success: false, message: 'A valid demo role is required' });
        return;
      }
      const { user, token } = await AuthService.demoLogin(role);
      res.cookie('token', token, cookieOptions);
      res.json({ success: true, user, token });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async logout(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    try {
      await AuthService.revokeSessions(req.user._id.toString());
      const { maxAge: _maxAge, ...clearOptions } = cookieOptions;
      res.clearCookie('token', clearOptions);
      res.json({ success: true, message: 'Logged out successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async me(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Not authenticated' });
        return;
      }
      const user = req.user.toObject();
      delete user.passwordHash;
      delete user.tokenVersion;
      res.json({ success: true, user });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Not authenticated' });
        return;
      }
      const input = profileSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ success: false, message: input.error.issues[0].message });
        return;
      }
      const updated = await AuthService.updateProfile(req.user._id.toString(), input.data);
      res.json({ success: true, user: updated });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
