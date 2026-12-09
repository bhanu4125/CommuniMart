import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  getRefreshCookieOptions,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
} from '../utils/jwt';

describe('JWT Access & Refresh Token Utilities', () => {
  it('signs and verifies access and refresh tokens separately', () => {
    const access = signAccessToken('user-101', 'resident');
    const refresh = signRefreshToken('user-101', 2);

    const decodedAccess = verifyAccessToken(access);
    assert.strictEqual(decodedAccess.id, 'user-101');
    assert.strictEqual(decodedAccess.role, 'resident');
    assert.strictEqual(decodedAccess.type, 'access');

    const decodedRefresh = verifyRefreshToken(refresh);
    assert.strictEqual(decodedRefresh.id, 'user-101');
    assert.strictEqual(decodedRefresh.tokenVersion, 2);
    assert.strictEqual(decodedRefresh.type, 'refresh');
  });

  it('rejects refresh tokens passed to verifyAccessToken', () => {
    const refresh = signRefreshToken('user-101', 0);
    assert.throws(() => verifyAccessToken(refresh));
  });

  it('returns HttpOnly cookie options for refresh tokens', () => {
    const opts = getRefreshCookieOptions();
    assert.strictEqual(opts.httpOnly, true);
    assert.strictEqual(opts.path, '/');
    assert.strictEqual(opts.maxAge, 7 * 24 * 60 * 60 * 1000);
  });
});
