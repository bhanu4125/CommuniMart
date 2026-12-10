import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { isValidGateCode, verifyGateCode } from '../modules/auth/verifyCode';

const originalCodes = process.env.SOCIETY_VERIFICATION_CODES;

afterEach(() => {
  if (originalCodes === undefined) {
    delete process.env.SOCIETY_VERIFICATION_CODES;
  } else {
    process.env.SOCIETY_VERIFICATION_CODES = originalCodes;
  }
});

describe('Community Invite-Code Verification', () => {
  it('validates configured invite codes case-insensitively', () => {
    process.env.SOCIETY_VERIFICATION_CODES = 'GREEN2026, MEADOWS2026';
    assert.strictEqual(isValidGateCode(' green2026 '), true);
    assert.strictEqual(isValidGateCode('MEADOWS2026'), true);
    assert.strictEqual(isValidGateCode('INVALID99'), false);
    assert.strictEqual(isValidGateCode(''), false);
  });

  it('returns 200 for valid code and 400 for invalid code in verifyGateCode', () => {
    process.env.SOCIETY_VERIFICATION_CODES = 'GREEN2026';

    const capture = () => {
      const state: { status: number; body: any } = { status: 200, body: null };
      const res: any = {
        status(code: number) {
          state.status = code;
          return this;
        },
        json(payload: any) {
          state.body = payload;
          return this;
        }
      };
      return { res, state };
    };

    const valid = capture();
    verifyGateCode({ body: { code: 'green2026' } } as any, valid.res);
    assert.strictEqual(valid.state.status, 200);
    assert.strictEqual(valid.state.body.verified, true);

    const invalid = capture();
    verifyGateCode({ body: { code: 'WRONG' } } as any, invalid.res);
    assert.strictEqual(invalid.state.status, 400);
    assert.strictEqual(invalid.state.body.verified, false);
  });
});
