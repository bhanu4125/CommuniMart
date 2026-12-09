import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { InventoryService } from '../modules/products/inventory.service';

describe('Inventory Atomic Stock Decrement & Low-Stock Alerts', () => {
  const originalFindOneAndUpdate = Product.findOneAndUpdate;
  const originalUpdateOne = Product.updateOne;

  afterEach(() => {
    Product.findOneAndUpdate = originalFindOneAndUpdate;
    Product.updateOne = originalUpdateOne;
  });

  it('decrements stock atomically with $gte guard and triggers lowStockAlert below threshold', async () => {
    let capturedFilter: Record<string, any> | undefined;
    let capturedUpdate: Record<string, any> | undefined;

    (Product as any).findOneAndUpdate = async (
      filter: Record<string, any>,
      update: Record<string, any>
    ) => {
      capturedFilter = filter;
      capturedUpdate = update;
      return {
        _id: 'prod-1',
        stock: 2,
        lowStockThreshold: 2,
        available: true
      };
    };

    const result = await InventoryService.decrementStockAtomically('prod-1', 3);
    assert.deepStrictEqual(capturedFilter?.stock, { $gte: 3 });
    assert.deepStrictEqual(capturedUpdate?.$inc, { stock: -3 });
    assert.strictEqual(result.remainingStock, 2);
    assert.strictEqual(result.lowStockAlert, true);
  });

  it('marks product unavailable when remaining stock reaches zero and rejects insufficient stock', async () => {
    let markedUnavailable = false;
    (Product as any).findOneAndUpdate = async () => ({
      _id: 'prod-2',
      stock: 0,
      lowStockThreshold: 2,
      available: true
    });
    (Product as any).updateOne = async (_f: any, update: any) => {
      if (update?.$set?.available === false) markedUnavailable = true;
      return { modifiedCount: 1 };
    };

    const res = await InventoryService.decrementStockAtomically('prod-2', 1);
    assert.strictEqual(res.remainingStock, 0);
    assert.strictEqual(res.lowStockAlert, true);
    assert.strictEqual(markedUnavailable, true);

    (Product as any).findOneAndUpdate = async () => null;
    await assert.rejects(
      () => InventoryService.decrementStockAtomically('prod-2', 5),
      /Insufficient stock/
    );
  });
});
