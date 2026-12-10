import { describe, it } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import app from '../app';
import { sanitizePayload } from '../middleware/mongoSanitize';

describe('Security Middleware (Rate Limit & NoSQL Sanitize)', () => {
  it('replaces MongoDB operator keys ($ and .) in nested payloads', () => {
    const malicious = {
      email: 'resident@example.com',
      password: { $gt: '' },
      nested: { 'profile.role': 'committee_admin', $ne: null }
    };

    const sanitized = sanitizePayload(malicious) as Record<string, any>;
    assert.strictEqual('$gt' in sanitized.password, false);
    assert.strictEqual('_gt' in sanitized.password, true);
    assert.strictEqual('$ne' in sanitized.nested, false);
    assert.strictEqual('profile.role' in sanitized.nested, false);
    assert.strictEqual(sanitized.nested['profile_role'], 'committee_admin');
  });

  it('attaches standard RateLimit headers to /api/health responses', async () => {
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));

    try {
      const address = server.address();
      if (!address || typeof address === 'string') {
        throw new Error('Unexpected server address');
      }

      const res = await fetch(`http://127.0.0.1:${address.port}/api/health`);
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('ratelimit-limit'));
      assert.ok(res.headers.get('ratelimit-remaining'));
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});
