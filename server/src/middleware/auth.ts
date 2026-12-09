import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { IUserDocument } from '../models/User';
import { getJwtSecret } from '../utils/jwt';

export interface AuthRequest extends Request {
  user?: IUserDocument;
}

export const requireVerifiedResident = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }
  if (req.user.verificationStatus !== 'verified' && req.user.role !== 'committee_admin') {
    res.status(403).json({
      success: false,
      message: 'Neighborhood verification is required for this action'
    });
    return;
  }
  next();
};

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret()) as { id: string; tokenVersion?: number };

    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || user.isSuspended || (decoded.tokenVersion ?? 0) !== user.tokenVersion) {
      res.status(401).json({ success: false, message: 'User not found or session invalid' });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
