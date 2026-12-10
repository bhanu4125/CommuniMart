import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthRequest } from '../../middleware/auth';
import {
  addressUpdateSchema,
  loginSchema,
  passwordResetRequestSchema,
  passwordResetSchema,
  profileSchema,
  registerSchema
} from './auth.validation';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 15 * 60 * 1000
};

const refreshCookieOptions = {
  ...cookieOptions,
  path: '/api/auth',
  maxAge: 30 * 24 * 60 * 60 * 1000
};

const setAuthCookies = (res: Response, token: string, refreshToken: string): void => {
  res.cookie('token', token, cookieOptions);
  res.cookie('refreshToken', refreshToken, refreshCookieOptions);
};

const clearAuthCookies = (res: Response): void => {
  res.clearCookie('token', { ...cookieOptions, maxAge: undefined });
  res.clearCookie('refreshToken', { ...refreshCookieOptions, maxAge: undefined });
};

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const input = registerSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ success: false, message: input.error.issues[0].message });
        return;
      }
      const { user, token, refreshToken } = await AuthService.register(input.data);
      setAuthCookies(res, token, refreshToken);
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
      const { user, token, refreshToken } = await AuthService.login(
        input.data.email,
        input.data.password
      );
      setAuthCookies(res, token, refreshToken);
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
      const { user, token, refreshToken } = await AuthService.adminLogin(
        input.data.email,
        input.data.password
      );
      setAuthCookies(res, token, refreshToken);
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
      const { user, token, refreshToken } = await AuthService.residentLogin(
        input.data.email,
        input.data.password
      );
      setAuthCookies(res, token, refreshToken);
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
      const { user, token, refreshToken } = await AuthService.demoLogin(role);
      setAuthCookies(res, token, refreshToken);
      res.json({ success: true, user, token });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async refresh(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (typeof refreshToken !== 'string' || refreshToken.length < 32) {
        res.status(401).json({ success: false, message: 'Session refresh required' });
        return;
      }
      const session = await AuthService.rotateRefreshToken(refreshToken);
      setAuthCookies(res, session.token, session.refreshToken);
      res.json({ success: true, token: session.token });
    } catch {
      clearAuthCookies(res);
      res.status(401).json({ success: false, message: 'Session refresh failed' });
    }
  }

  static async requestPasswordReset(req: Request, res: Response): Promise<void> {
    const input = passwordResetRequestSchema.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ success: false, message: input.error.issues[0].message });
      return;
    }
    try {
      await AuthService.requestPasswordReset(input.data.email);
      res.status(202).json({
        success: true,
        message: 'If that account exists, password reset instructions have been sent.'
      });
    } catch {
      res.status(503).json({
        success: false,
        message: 'Password recovery is temporarily unavailable. Please try again later.'
      });
    }
  }

  static async resetPassword(req: Request, res: Response): Promise<void> {
    const input = passwordResetSchema.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ success: false, message: input.error.issues[0].message });
      return;
    }
    try {
      await AuthService.resetPassword(input.data.token, input.data.password);
      clearAuthCookies(res);
      res.json({ success: true, message: 'Password updated. Please sign in again.' });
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
      clearAuthCookies(res);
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

  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Not authenticated' });
        return;
      }
      const user = await AuthService.getProfile(req.user._id.toString());
      res.json({ success: true, user });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  }

  static async updateAddress(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Not authenticated' });
        return;
      }
      const input = addressUpdateSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({ success: false, message: input.error.issues[0].message });
        return;
      }
      const updated = await AuthService.updateAddress(req.user._id.toString(), input.data);
      res.json({ success: true, user: updated });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
