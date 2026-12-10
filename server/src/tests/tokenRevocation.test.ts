import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { AuthService } from '../modules/auth/auth.service';
import { clearRevokedTokens, isTokenRevoked, revokeToken } from '../modules/auth/tokenStore';

describe('Token Refresh & Logout Revocation', () => {
  beforeEach(() => {
    clearRevokedTokens();
  });

  it('tracks revoked tokens via SHA-256 hash in tokenStore', () => {
    const token = 'sample.jwt.token';
    assert.strictEqual(isTokenRevoked(token), false);

    revokeToken(token, Date.now() + 60_000);
    assert.strictEqual(isTokenRevoked(token), true);
  });

  it('rejects refreshAccessToken when token is missing or revoked', async () => {
    await assert.rejects(() => AuthService.refreshAccessToken(''), /missing or revoked/);

    const revoked = 'revoked.refresh.token';
    AuthService.revokeSessionTokens(undefined, revoked);
    await assert.rejects(() => AuthService.refreshAccessToken(revoked), /missing or revoked/);
  });
});
