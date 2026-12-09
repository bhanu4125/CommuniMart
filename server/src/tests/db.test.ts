import { describe, it } from 'node:test';
import assert from 'node:assert';
import { DB_POOL_OPTIONS, disconnectDB } from '../config/db';

describe('MongoDB Pool & Shutdown Configuration', () => {
  it('configures bounded connection pool options', () => {
    assert.strictEqual(DB_POOL_OPTIONS.maxPoolSize, 20);
    assert.strictEqual(DB_POOL_OPTIONS.minPoolSize, 2);
    assert.strictEqual(DB_POOL_OPTIONS.serverSelectionTimeoutMS, 5000);
    assert.strictEqual(DB_POOL_OPTIONS.socketTimeoutMS, 45000);
  });

  it('resolves disconnectDB safely when already disconnected', async () => {
    await assert.doesNotReject(async () => {
      await disconnectDB();
    });
  });
});
