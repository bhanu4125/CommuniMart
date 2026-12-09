import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { OrderService } from '../modules/orders/order.service';

describe('Order Cancellation & Inventory Restoration', () => {
  const originalOrderFindById = Order.findById;
  const originalOrderFindOneAndUpdate = Order.findOneAndUpdate;
  const originalProductFindOneAndUpdate = Product.findOneAndUpdate;

  afterEach(() => {
    Order.findById = originalOrderFindById;
    Order.findOneAndUpdate = originalOrderFindOneAndUpdate;
    Product.findOneAndUpdate = originalProductFindOneAndUpdate;
  });

  it('cancels active order and atomically restores product availability and stock', async () => {
    let restoredProductUpdate: Record<string, any> | undefined;

    (Order as any).findById = async () => ({
      _id: 'ord-cancel-1',
      product: 'prod-cancel-1',
      buyer: 'buyer-1',
      seller: 'seller-1',
      status: 'Requested',
      quantity: 2
    });

    (Order as any).findOneAndUpdate = async (_f: any, _u: any) => ({
      _id: 'ord-cancel-1',
      status: 'Cancelled'
    });

    (Product as any).findOneAndUpdate = async (_f: any, update: any) => {
      restoredProductUpdate = update;
      return { _id: 'prod-cancel-1', available: true };
    };

    const cancelled = await OrderService.cancelOrder(
      'buyer-1',
      'ord-cancel-1',
      'Schedule conflict'
    );

    assert.strictEqual(cancelled.status, 'Cancelled');
    assert.deepStrictEqual(restoredProductUpdate?.$set, { available: true, status: 'active' });
    assert.deepStrictEqual(restoredProductUpdate?.$inc, { stock: 2 });
  });

  it('rejects cancellation of Completed orders', async () => {
    (Order as any).findById = async () => ({
      _id: 'ord-done',
      product: 'prod-1',
      buyer: 'buyer-1',
      seller: 'seller-1',
      status: 'Completed'
    });

    await assert.rejects(
      () => OrderService.cancelOrder('buyer-1', 'ord-done'),
      /cannot be cancelled once Completed/
    );
  });
});
