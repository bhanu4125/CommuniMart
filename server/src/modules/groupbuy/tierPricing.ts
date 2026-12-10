import { IGroupBuyTier } from '../../models/GroupBuy';

export interface TierPricingEvaluation {
  basePrice: number;
  currentUnits: number;
  targetUnits: number;
  thresholdReached: boolean;
  unlockedDiscountPercent: number;
  effectiveUnitPrice: number;
  nextTier: IGroupBuyTier | null;
  unitsToNextTier: number;
}

export const evaluateGroupBuyPricing = (input: {
  basePrice: number;
  currentUnits: number;
  targetUnits: number;
  tiers: IGroupBuyTier[];
}): TierPricingEvaluation => {
  const sortedTiers = [...(input.tiers || [])].sort((a, b) => a.minUnits - b.minUnits);

  let unlockedDiscountPercent = 0;
  let nextTier: IGroupBuyTier | null = null;

  for (const tier of sortedTiers) {
    if (input.currentUnits >= tier.minUnits) {
      unlockedDiscountPercent = Math.max(unlockedDiscountPercent, tier.discountPercent);
    } else if (!nextTier) {
      nextTier = tier;
    }
  }

  const effectiveUnitPrice = Math.max(
    0,
    Math.round(input.basePrice * (1 - unlockedDiscountPercent / 100))
  );

  return {
    basePrice: input.basePrice,
    currentUnits: input.currentUnits,
    targetUnits: input.targetUnits,
    thresholdReached: input.currentUnits >= input.targetUnits,
    unlockedDiscountPercent,
    effectiveUnitPrice,
    nextTier,
    unitsToNextTier: nextTier ? Math.max(0, nextTier.minUnits - input.currentUnits) : 0
  };
};
