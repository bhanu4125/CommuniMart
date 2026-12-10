import test from 'node:test';
import assert from 'node:assert/strict';
import { Product } from '../models/Product.js';

test('Product schema defines compound index on communityId, category, and createdAt', () => {
  const indexes = Product.schema.indexes();
  const hasCompoundIndex = indexes.some(([fields]) => {
    return fields.communityId === 1 && fields.category === 1 && fields.createdAt === -1;
  });

  assert.equal(hasCompoundIndex, true);
});
