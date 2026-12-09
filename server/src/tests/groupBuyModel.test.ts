import { describe, it } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { GroupBuy } from '../models/GroupBuy';

describe('GroupBuy Schema & Tier Discount Calculation', () => {
  it('validates GroupBuy pool and computes highest unlocked tier discount', async () => {
    const pool = new GroupBuy({
      product: new mongoose.Types.ObjectId(),
      seller: new mongoose.Types.ObjectId(),
      communityId: new mongoose.Types.ObjectId(),
      title: 'Organic Alphonso Mango Bulk Box',
      basePrice: 1200,
      targetUnits: 10,
      currentUnits: 12,
      tiers: [
        { minUnits: 5, discountPercent: 10 },
        { minUnits: 10, discountPercent: 20 }
      ],
      expiresAt: new Date(Date.now() + 86_400_000)
    });

    await assert.doesNotReject(() => pool.validate());
    assert.strictEqual(pool.unlockedTierDiscount(), 20);
  });

  it('rejects GroupBuy with targetUnits < 2', async () => {
    const invalid = new GroupBuy({
      product: new mongoose.Types.ObjectId(),
      seller: new mongoose.Types.ObjectId(),
      title: 'Invalid Pool',
      basePrice: 500,
      targetUnits: 1,
      expiresAt: new Date(Date.now() + 86_400_000)
    });

    await assert.rejects(() => invalid.validate());
  });
});
