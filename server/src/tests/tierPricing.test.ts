import { describe, it } from 'node:test';
import assert from 'node:assert';
import { evaluateGroupBuyPricing } from '../modules/groupbuy/tierPricing';

describe('GroupBuy Tier-Pricing Unlock Logic', () => {
  const tiers = [
    { minUnits: 5, discountPercent: 10 },
    { minUnits: 10, discountPercent: 25 }
  ];

  it('unlocks first tier at 5 units and reports units remaining to next tier', () => {
    const eval1 = evaluateGroupBuyPricing({
      basePrice: 1000,
      currentUnits: 6,
      targetUnits: 10,
      tiers
    });

    assert.strictEqual(eval1.thresholdReached, false);
    assert.strictEqual(eval1.unlockedDiscountPercent, 10);
    assert.strictEqual(eval1.effectiveUnitPrice, 900);
    assert.strictEqual(eval1.nextTier?.minUnits, 10);
    assert.strictEqual(eval1.unitsToNextTier, 4);
  });

  it('unlocks top tier at 10+ units with 0 units remaining', () => {
    const eval2 = evaluateGroupBuyPricing({
      basePrice: 1000,
      currentUnits: 12,
      targetUnits: 10,
      tiers
    });

    assert.strictEqual(eval2.thresholdReached, true);
    assert.strictEqual(eval2.unlockedDiscountPercent, 25);
    assert.strictEqual(eval2.effectiveUnitPrice, 750);
    assert.strictEqual(eval2.nextTier, null);
    assert.strictEqual(eval2.unitsToNextTier, 0);
  });
});
