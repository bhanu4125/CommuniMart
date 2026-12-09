import { describe, it } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { Cart } from '../models/Cart';

describe('Persistent Cart Schema', () => {
  it('validates cart items and recalculates subtotal', async () => {
    const cart = new Cart({
      user: new mongoose.Types.ObjectId(),
      communityId: new mongoose.Types.ObjectId(),
      items: [
        {
          product: new mongoose.Types.ObjectId(),
          quantity: 2,
          unitPriceSnapshot: 150,
          addedAt: new Date()
        },
        {
          product: new mongoose.Types.ObjectId(),
          quantity: 1,
          unitPriceSnapshot: 200,
          addedAt: new Date()
        }
      ]
    });

    await assert.doesNotReject(() => cart.validate());
    const subtotal = cart.recalculateSubtotal();
    assert.strictEqual(subtotal, 500);
    assert.strictEqual(cart.subtotal, 500);
    assert.strictEqual(cart.currency, 'INR');
  });

  it('rejects cart items with quantity < 1 or negative unit price', async () => {
    const invalid = new Cart({
      user: new mongoose.Types.ObjectId(),
      items: [
        {
          product: new mongoose.Types.ObjectId(),
          quantity: 0,
          unitPriceSnapshot: 100,
          addedAt: new Date()
        }
      ]
    });

    await assert.rejects(() => invalid.validate());
  });
});
