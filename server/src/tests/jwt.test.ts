import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { getJwtSecret, signToken } from '../utils/jwt';
import { isValidGateCode } from '../modules/auth/verifyCode';

describe('JWT configuration and revocation claims', () => {
  it('requires a sufficiently long configured secret', () => {
    const previous = process.env.JWT_SECRET;
    try {
      delete process.env.JWT_SECRET;
      assert.throws(() => getJwtSecret(), /JWT_SECRET must be configured/);
      process.env.JWT_SECRET = 'short';
      assert.throws(() => getJwtSecret(), /JWT_SECRET must be configured/);
    } finally {
      if (previous === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = previous;
    }
  });

  it('includes the user token version in signed sessions', () => {
    const previous = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters';
    try {
      const token = signToken('resident-id', 7);
      const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
      assert.equal(payload.id, 'resident-id');
      assert.equal(payload.tokenVersion, 7);
    } finally {
      if (previous === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = previous;
    }
  });

  it('only accepts configured society verification codes', () => {
    const previous = process.env.SOCIETY_VERIFICATION_CODES;
    try {
      process.env.SOCIETY_VERIFICATION_CODES = 'gated-123, other-code';
      assert.equal(isValidGateCode('GATED-123'), true);
      assert.equal(isValidGateCode('unknown'), false);
      assert.equal(isValidGateCode(123), false);
    } finally {
      if (previous === undefined) delete process.env.SOCIETY_VERIFICATION_CODES;
      else process.env.SOCIETY_VERIFICATION_CODES = previous;
    }
  });
});
