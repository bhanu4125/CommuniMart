import { describe, it } from 'node:test';
import assert from 'node:assert';
import { shouldAttemptTokenRefresh } from '../lib/axiosRefresh';

describe('Axios JWT Refresh Interceptor Helpers', () => {
  it('attempts refresh on first 401 for protected endpoints', () => {
    assert.strictEqual(
      shouldAttemptTokenRefresh(401, { url: '/products', headers: {} as any }),
      true
    );
  });

  it('skips refresh on retried requests, non-401 errors, and auth endpoints', () => {
    assert.strictEqual(
      shouldAttemptTokenRefresh(401, { url: '/products', _retry: true, headers: {} as any }),
      false
    );
    assert.strictEqual(
      shouldAttemptTokenRefresh(403, { url: '/products', headers: {} as any }),
      false
    );
    assert.strictEqual(
      shouldAttemptTokenRefresh(401, { url: '/auth/refresh', headers: {} as any }),
      false
    );
  });
});
