import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { GroupBuy } from '../models/GroupBuy';
import { Product } from '../models/Product';
import { createGroupBuySchema, GroupBuyService } from '../modules/groupbuy/groupBuy.service';

describe('GroupBuy Create & Join Pool Endpoints', () => {
  const originalProductFindOne = Product.findOne;
  const originalGroupBuyCreate = GroupBuy.create;
  const originalGroupBuyFindOneAndUpdate = GroupBuy.findOneAndUpdate;

  afterEach(() => {
    Product.findOne = originalProductFindOne;
    GroupBuy.create = originalGroupBuyCreate;
    GroupBuy.findOneAndUpdate = originalGroupBuyFindOneAndUpdate;
  });

  it('creates a group-buy pool for the listing owner and validates payload', async () => {
    const parsed = createGroupBuySchema.parse({
      productId: '507f1f77bcf86cd799439041',
      title: 'Sunday Sourdough Bulk Pool',
      targetUnits: 8,
      tiers: [{ minUnits: 8, discountPercent: 15 }],
      expiresAt: new Date(Date.now() + 86_400_000).toISOString()
    });

    (Product as any).findOne = async () => ({
      _id: parsed.productId,
      seller: 'seller-gb-1',
      price: 250
    });
    (GroupBuy as any).create = async (doc: any) => ({ _id: 'gb-1', ...doc });

    const created = await GroupBuyService.createPool('seller-gb-1', parsed);
    assert.strictEqual(created.title, 'Sunday Sourdough Bulk Pool');
    assert.strictEqual(created.basePrice, 250);
  });

  it('joins pool atomically and unlocks status when currentUnits reaches targetUnits', async () => {
    let saved = false;
    (GroupBuy as any).findOneAndUpdate = async () => ({
      _id: 'gb-1',
      targetUnits: 5,
      currentUnits: 5,
      status: 'open',
      async save() {
        saved = true;
      }
    });

    const joined = await GroupBuyService.joinPool('buyer-gb-1', 'gb-1', 2);
    assert.strictEqual(joined.status, 'unlocked');
    assert.strictEqual(saved, true);
  });
});
