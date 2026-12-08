import bcrypt from 'bcryptjs';
import { User, IUserDocument } from '../../models/User';
import { UserRole } from '../../types';
import { signToken } from '../../utils/jwt';
import { isValidGateCode } from './verifyCode';

export class AuthService {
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

    const token = signToken(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');

    return { user: userSafe, token };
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

    const token = signToken(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');
    return { user: userSafe, token };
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

    const token = signToken(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');
    return { user: userSafe, token };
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

    const token = signToken(user._id.toString(), user.tokenVersion);
    const userSafe = await User.findById(user._id).select('-passwordHash -tokenVersion');

    return { user: userSafe, token };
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

  static async demoLogin(role: UserRole = 'resident') {
    if (process.env.NODE_ENV === 'production' || process.env.DEMO_AUTH_ENABLED !== 'true') {
      throw new Error('Demo authentication is disabled');
    }

    const user = await User.findOne({ role, isSuspended: false }).select(
      '-passwordHash -tokenVersion'
    );
    if (!user) {
      throw new Error('No demo user exists for this role. Please run the database seed.');
    }

    const token = signToken(user._id.toString(), user.tokenVersion);
    return { user, token };
  }

  static async revokeSessions(userId: string) {
    await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
  }
}
