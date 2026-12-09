import jwt from 'jsonwebtoken';

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters');
  }
  return secret;
};

export const signToken = (id: string, tokenVersion: number): string =>
  jwt.sign({ id, tokenVersion }, getJwtSecret(), { expiresIn: '15m' });
