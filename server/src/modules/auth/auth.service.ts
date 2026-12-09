import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { User, IUserDocument } from '../../models/User';
import { RefreshSession } from '../../models/RefreshSession';
import { UserRole } from '../../types';
import { signToken } from '../../utils/jwt';
import { ensureEmailConfigured, sendPasswordResetEmail } from '../../utils/email';
import { isValidGateCode } from './verifyCode';

const refreshTokenLifetimeMs = 30 * 24 * 60 * 60 * 1000;
const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');

export class AuthService {
  private static async createSession(userId: string, tokenVersion: number) {
    const refreshToken = randomBytes(48).toString('base64url');
    await RefreshSession.create({
      user: userId,
      currentTokenHash: hashToken(refreshToken),
      tokenVersion,
      expiresAt: new Date(Date.now() + refreshTokenLifetimeMs)
    });
    return { token: signToken(userId, tokenVersion), refreshToken };
  }

  static async register(data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    phase?: string;
    block: string;
    flatNumber: string;
    hideFlatNumber?: boolean;
    verificationCode?: string;
    upiId?: string;
  }) {
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      throw new Error('A resident with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const isVerified = isValidGateCode(data.verificationCode);

    const user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      phone: data.phone,
      tokenVersion: 0,
      isSuspended: false,
      phase: data.phase || 'Phase 1 - Green Meadows',
      block: data.block,
      flatNumber: data.flatNumber,
      hideFlatNumber: data.hideFlatNumber ?? false,
      role: 'resident',
      verificationStatus: isVerified ? 'verified' : 'pending',
      upiId: data.upiId || `${data.phone}@upi`,
      badges: isVerified ? ['Verified Resident'] : []
    });

    const session = await this.createSession(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');

    return { user: userSafe, ...session };
  }

  static async adminLogin(email: string, password: string) {
    const user = await User.findOne({ email: email.toLowerCase(), role: 'committee_admin' });
    if (!user) {
      throw new Error('Committee Admin account not found');
    }
    if (user.isSuspended) {
      throw new Error('This account has been suspended');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Invalid admin password');
    }

    if (user.role !== 'committee_admin') {
      throw new Error(
        'Access denied: This login portal is strictly reserved for Society Committee Administrators'
      );
    }

    const session = await this.createSession(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');
    return { user: userSafe, ...session };
  }

  static async residentLogin(email: string, password: string) {
    const user = await User.findOne({
      email: email.toLowerCase(),
      role: { $in: ['resident', 'verified_seller'] }
    });
    if (!user) {
      throw new Error('Resident account not found. Please check your email or register your unit.');
    }
    if (user.isSuspended) {
      throw new Error('This account has been suspended');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Invalid resident password');
    }

    const session = await this.createSession(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');
    return { user: userSafe, ...session };
  }

  static async login(email: string, password: string) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new Error('Invalid email or password');
    }
    if (user.isSuspended) {
      throw new Error('This account has been suspended');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const session = await this.createSession(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');

    return { user: userSafe, ...session };
  }

  static async getProfile(userId: string) {
    const user = await User.findById(userId).select('-passwordHash -tokenVersion');
    if (!user) throw new Error('User not found');
    return user;
  }

  static async updateProfile(
    userId: string,
    data: Partial<
      Pick<IUserDocument, 'name' | 'phone' | 'hideFlatNumber' | 'avatar' | 'upiId' | 'bio'>
    >
  ) {
    const user = await User.findByIdAndUpdate(userId, data, {
      new: true,
      runValidators: true
    }).select('-passwordHash -tokenVersion');
    return user;
  }

  static async updateAddress(
    userId: string,
    data: {
      phase?: string;
      block: string;
      flatNumber: string;
      hideFlatNumber?: boolean;
    }
  ) {
    const updateFields: Record<string, unknown> = {
      block: data.block.trim(),
      flatNumber: data.flatNumber.trim()
    };
    if (data.phase !== undefined) {
      updateFields.phase = data.phase.trim();
    }
    if (data.hideFlatNumber !== undefined) {
      updateFields.hideFlatNumber = data.hideFlatNumber;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-passwordHash -tokenVersion');

    if (!user) throw new Error('User not found');
    return user;
  }

  static async demoLogin(role: UserRole = 'resident') {
    if (process.env.NODE_ENV === 'production' || process.env.DEMO_AUTH_ENABLED !== 'true') {
      throw new Error('Demo authentication is disabled');
    }

    const user = await User.findOne({ role, isSuspended: false }).select('-passwordHash');
    if (!user) {
      throw new Error('No demo user exists for this role. Please run the database seed.');
    }

    const session = await this.createSession(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');
    return { user: userSafe, ...session };
  }

  static async rotateRefreshToken(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    const session = await RefreshSession.findOne({ currentTokenHash: tokenHash });
    if (!session) {
      const replayed = await RefreshSession.findOne({ usedTokenHashes: tokenHash });
      if (replayed) {
        await RefreshSession.findByIdAndUpdate(replayed._id, { $set: { revokedAt: new Date() } });
      }
      throw new Error('Invalid or expired refresh token');
    }

    const now = new Date();
    const user = await User.findById(session.user);
    if (
      !user ||
      user.isSuspended ||
      session.revokedAt ||
      session.expiresAt <= now ||
      session.tokenVersion !== user.tokenVersion
    ) {
      await RefreshSession.findByIdAndUpdate(session._id, { $set: { revokedAt: now } });
      throw new Error('Invalid or expired refresh token');
    }

    const nextRefreshToken = randomBytes(48).toString('base64url');
    const rotated = await RefreshSession.findOneAndUpdate(
      {
        _id: session._id,
        currentTokenHash: tokenHash,
        revokedAt: null,
        expiresAt: { $gt: now },
        tokenVersion: user.tokenVersion
      },
      {
        $set: { currentTokenHash: hashToken(nextRefreshToken) },
        $addToSet: { usedTokenHashes: tokenHash }
      },
      { new: true }
    );
    if (!rotated) {
      await RefreshSession.findByIdAndUpdate(session._id, { $set: { revokedAt: now } });
      throw new Error('Invalid or expired refresh token');
    }

    return {
      token: signToken(user._id.toString(), user.tokenVersion),
      refreshToken: nextRefreshToken
    };
  }

  static async requestPasswordReset(email: string): Promise<void> {
    ensureEmailConfigured();
    const clientUrl = new URL(process.env.CLIENT_URL || 'http://localhost:5173');
    if (!['http:', 'https:'].includes(clientUrl.protocol)) {
      throw new Error('CLIENT_URL must use HTTP or HTTPS');
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return;

    const resetToken = randomBytes(32).toString('base64url');
    const resetTokenHash = hashToken(resetToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await User.findByIdAndUpdate(user._id, {
      $set: {
        passwordResetTokenHash: resetTokenHash,
        passwordResetExpiresAt: expiresAt
      }
    });

    const resetUrl = new URL('/reset-password', clientUrl);
    resetUrl.searchParams.set('token', resetToken);
    await sendPasswordResetEmail(user.email, resetUrl.toString());
  }

  static async resetPassword(resetToken: string, password: string): Promise<void> {
    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date();
    const user = await User.findOneAndUpdate(
      {
        passwordResetTokenHash: hashToken(resetToken),
        passwordResetExpiresAt: { $gt: now }
      },
      {
        $set: { passwordHash },
        $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
        $inc: { tokenVersion: 1 }
      },
      { new: true }
    );
    if (!user) throw new Error('Password reset token is invalid or expired');
    await RefreshSession.updateMany(
      { user: user._id, revokedAt: null },
      { $set: { revokedAt: now } }
    );
  }

  static async revokeSessions(userId: string) {
    await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
    await RefreshSession.updateMany(
      { user: userId, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
  }
}
