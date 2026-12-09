import { describe, it } from 'node:test';
import assert from 'node:assert';
import { logger, morganStream } from '../config/logger';
import { requestLogger } from '../middleware/requestLogger';

describe('Structured Logging (Morgan & Winston)', () => {
  it('configures Winston logger with service metadata and morganStream', () => {
    assert.strictEqual(logger.defaultMeta?.service, 'communimart-api');
    assert.strictEqual(typeof morganStream.write, 'function');
    assert.doesNotThrow(() => morganStream.write('GET /api/health 200 - 2.1 ms\n'));
  });

  it('exports Express-compatible requestLogger middleware', () => {
    assert.strictEqual(typeof requestLogger, 'function');
    assert.strictEqual(requestLogger.length, 3);
  });
});
