import { CookieOptions } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';

export interface AccessTokenPayload {
  id: string;
  role: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  id: string;
  tokenVersion: number;
  type: 'refresh';
}

const getAccessSecret = (): string =>
  process.env.JWT_SECRET || 'super_secret_communimart_jwt_key_2025_society_token_secure';

const getRefreshSecret = (): string =>
  process.env.JWT_REFRESH_SECRET || `${getAccessSecret()}_refresh`;

export const signAccessToken = (
  userId: string,
  role: string,
  expiresIn: SignOptions['expiresIn'] = '15m'
): string => {
  return jwt.sign({ id: userId, role, type: 'access' }, getAccessSecret(), { expiresIn });
};

export const signRefreshToken = (
  userId: string,
  tokenVersion = 0,
  expiresIn: SignOptions['expiresIn'] = '7d'
): string => {
  return jwt.sign({ id: userId, tokenVersion, type: 'refresh' }, getRefreshSecret(), {
    expiresIn
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, getAccessSecret()) as AccessTokenPayload;
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type: expected access token');
  }
  return decoded;
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded = jwt.verify(token, getRefreshSecret()) as RefreshTokenPayload;
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type: expected refresh token');
  }
  return decoded;
};

export const getRefreshCookieOptions = (): CookieOptions => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  };
};
