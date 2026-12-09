import { describe, it } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import app from '../app';

describe('Express App Middleware (CORS, Helmet, Compression)', () => {
  it('sets Helmet security headers and CORS headers on /api/health', async () => {
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));

    try {
      const address = server.address();
      if (!address || typeof address === 'string') {
        throw new Error('Unexpected server address');
      }

      const res = await fetch(`http://127.0.0.1:${address.port}/api/health`, {
        headers: {
          Origin: 'http://localhost:5173'
        }
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
      assert.strictEqual(res.headers.get('x-content-type-options'), 'nosniff');
      assert.strictEqual(res.headers.get('cross-origin-resource-policy'), 'cross-origin');
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});
