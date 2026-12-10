import { describe, it } from 'node:test';
import assert from 'node:assert';
import jwt from 'jsonwebtoken';
import { loginSchema } from '../modules/auth/auth.validation';
import { getRefreshCookieOptions } from '../modules/auth/auth.controller';
import { signRefreshToken } from '../modules/auth/auth.service';

describe('Login Endpoint Validation & Refresh Cookies', () => {
  it('validates login credentials and normalizes email', () => {
    const parsed = loginSchema.safeParse({
      email: ' Priya.Sharma@Example.com ',
      password: 'password123'
    });
    assert.strictEqual(parsed.success, true);
    if (parsed.success) {
      assert.strictEqual(parsed.data.email, 'priya.sharma@example.com');
    }

    const empty = loginSchema.safeParse({ email: 'bad', password: '' });
    assert.strictEqual(empty.success, false);
  });

  it('issues signed refresh tokens with HttpOnly cookie configuration', () => {
    const refresh = signRefreshToken('user-402', 1);
    const decoded = jwt.decode(refresh) as { id: string; tokenVersion: number; type: string };
    assert.strictEqual(decoded.id, 'user-402');
    assert.strictEqual(decoded.tokenVersion, 1);
    assert.strictEqual(decoded.type, 'refresh');

    const opts = getRefreshCookieOptions();
    assert.strictEqual(opts.httpOnly, true);
    assert.strictEqual(opts.path, '/');
    assert.strictEqual(opts.maxAge, 7 * 24 * 60 * 60 * 1000);
  });
});
