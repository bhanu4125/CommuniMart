import { describe, it } from 'node:test';
import assert from 'node:assert';
import { protect } from '../middleware/auth';
import { authorize, requireVerifiedResident } from '../middleware/rbac';

const mockRes = () => {
  const out: { statusCode: number; body: any } = { statusCode: 200, body: null };
  const res: any = {
    status(code: number) {
      out.statusCode = code;
      return this;
    },
    json(payload: any) {
      out.body = payload;
      return this;
    }
  };
  return { res, out };
};

describe('Protect & Authorize RBAC Route Guards', () => {
  it('rejects unauthenticated requests in protect guard with 401', async () => {
    const req: any = { cookies: {}, headers: {} };
    const { res, out } = mockRes();
    let called = false;

    await protect(req, res, () => {
      called = true;
    });

    assert.strictEqual(called, false);
    assert.strictEqual(out.statusCode, 401);
  });

  it('enforces role authorization and blocks unauthorized roles with 403', () => {
    const guard = authorize('committee_admin', 'verified_seller');
    const { res, out } = mockRes();
    let called = false;

    guard({ user: { role: 'resident' } } as any, res, () => {
      called = true;
    });

    assert.strictEqual(called, false);
    assert.strictEqual(out.statusCode, 403);

    guard({ user: { role: 'verified_seller' } } as any, res, () => {
      called = true;
    });
    assert.strictEqual(called, true);
  });

  it('blocks unverified non-admin residents in requireVerifiedResident', () => {
    const { res, out } = mockRes();
    let called = false;

    requireVerifiedResident(
      { user: { role: 'resident', verificationStatus: 'pending' } } as any,
      res,
      () => {
        called = true;
      }
    );
    assert.strictEqual(called, false);
    assert.strictEqual(out.statusCode, 403);

    requireVerifiedResident(
      { user: { role: 'resident', verificationStatus: 'verified' } } as any,
      res,
      () => {
        called = true;
      }
    );
    assert.strictEqual(called, true);
  });
});
