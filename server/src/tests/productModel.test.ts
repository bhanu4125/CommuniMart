import { describe, it } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { Product } from '../models/Product';

describe('Product Model (Community Scoping & Stock)', () => {
  it('validates communityId, stock, and hasSufficientStock helper', async () => {
    const product = new Product({
      title: 'Artisanal Sourdough Loaf',
      description: 'Freshly baked in Tower A',
      category: 'Fresh Home Bakes & Meals',
      listingMode: 'sell',
      price: 250,
      seller: new mongoose.Types.ObjectId(),
      communityId: new mongoose.Types.ObjectId(),
      stock: 5,
      lowStockThreshold: 2,
      block: 'Tower A'
    });

    await assert.doesNotReject(() => product.validate());
    assert.strictEqual(product.hasSufficientStock(3), true);
    assert.strictEqual(product.hasSufficientStock(6), false);
    assert.strictEqual(product.hasSufficientStock(0), false);
  });

  it('rejects negative stock values', async () => {
    const invalid = new Product({
      title: 'Invalid Stock Item',
      description: 'Should fail validation',
      category: 'Tools & Utilities',
      listingMode: 'sell',
      price: 100,
      seller: new mongoose.Types.ObjectId(),
      stock: -1,
      block: 'Tower B'
    });

    await assert.rejects(() => invalid.validate());
  });
});
