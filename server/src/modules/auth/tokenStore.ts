import crypto from 'crypto';

const revokedTokens = new Map<string, number>();

const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

export const revokeToken = (token: string, expiresAtMs?: number): void => {
  if (!token) return;
  const fallbackExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000;
  revokedTokens.set(hashToken(token), expiresAtMs || fallbackExpiry);
};

export const isTokenRevoked = (token: string): boolean => {
  if (!token) return true;
  const key = hashToken(token);
  const expiresAt = revokedTokens.get(key);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    revokedTokens.delete(key);
    return false;
  }
  return true;
};

export const clearRevokedTokens = (): void => {
  revokedTokens.clear();
};
