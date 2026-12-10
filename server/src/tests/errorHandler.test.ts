import { describe, it } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { z } from 'zod';
import app from '../app';
import { ApiError } from '../utils/ApiError';
import { errorHandler } from '../middleware/errorHandler';

const createMockResponse = () => {
  const result: { statusCode: number; body: any } = { statusCode: 200, body: null };
  const res: any = {
    statusCode: 200,
    status(code: number) {
      result.statusCode = code;
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      result.body = payload;
      return this;
    }
  };
  return { res, result };
};

describe('Centralized Error Handler & ApiError', () => {
  it('formats ApiError instances with statusCode and errors array', () => {
    const err = ApiError.badRequest('Invalid input', [{ field: 'price', message: 'Must be > 0' }]);
    const { res, result } = createMockResponse();

    errorHandler(err, {} as any, res, () => {});
    assert.strictEqual(result.statusCode, 400);
    assert.strictEqual(result.body.success, false);
    assert.strictEqual(result.body.message, 'Invalid input');
    assert.strictEqual(result.body.errors.length, 1);
  });

  it('normalizes ZodError and Mongo duplicate key errors', () => {
    const parsed = z.object({ title: z.string().min(3) }).safeParse({ title: 'a' });
    assert.strictEqual(parsed.success, false);
    if (!parsed.success) {
      const { res, result } = createMockResponse();
      errorHandler(parsed.error, {} as any, res, () => {});
      assert.strictEqual(result.statusCode, 400);
      assert.strictEqual(result.body.message, 'Validation failed');
    }

    const dup = { code: 11000, keyPattern: { email: 1 } };
    const { res, result } = createMockResponse();
    errorHandler(dup, {} as any, res, () => {});
    assert.strictEqual(result.statusCode, 409);
    assert.strictEqual(result.body.message, 'Duplicate value for email');
  });

  it('returns JSON 404 from notFoundHandler for unknown routes', async () => {
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));

    try {
      const address = server.address();
      if (!address || typeof address === 'string') {
        throw new Error('Unexpected server address');
      }

      const res = await fetch(`http://127.0.0.1:${address.port}/api/does-not-exist`);
      assert.strictEqual(res.status, 404);
      const data = (await res.json()) as { success: boolean; message: string };
      assert.strictEqual(data.success, false);
      assert.match(data.message, /Route not found/);
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});
