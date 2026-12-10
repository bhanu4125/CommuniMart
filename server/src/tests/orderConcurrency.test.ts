import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { Notification } from '../models/Notification';
import { OrderService } from '../modules/orders/order.service';

describe('Order Concurrency & Overselling Prevention Tests', () => {
  const originalProductFindOne = Product.findOne;
  const originalProductFindOneAndUpdate = Product.findOneAndUpdate;
  const originalOrderCreate = Order.create;
  const originalOrderFindById = Order.findById;
  const originalNotificationCreate = Notification.create;

  afterEach(() => {
    Product.findOne = originalProductFindOne;
    Product.findOneAndUpdate = originalProductFindOneAndUpdate;
    Order.create = originalOrderCreate;
    Order.findById = originalOrderFindById;
    Notification.create = originalNotificationCreate;
  });

  it('allows only one buyer to claim the last available item under 5 concurrent order requests', async () => {
    let available = true;
    const sellerId = 'seller-concurrent-1';
    const productId = 'prod-last-item';

    (Product as any).findOne = () => ({
      populate: async () => ({
        _id: productId,
        title: 'Last Sourdough Loaf',
        price: 250,
        available: true,
        seller: { _id: sellerId }
      })
    });

    (Product as any).findOneAndUpdate = async (filter: Record<string, any>) => {
      if (filter.available === true) {
        if (!available) return null;
        available = false;
        return { _id: productId, available: false };
      }
      return null;
    };

    (Order as any).create = async (doc: any) => ({ _id: `ord-${doc.buyer}`, ...doc });
    (Order as any).findById = (id: string) => ({
      populate() {
        return this;
      },
      then(resolve: (v: any) => void) {
        resolve({ _id: id, status: 'Requested' });
      }
    });
    (Notification as any).create = async () => ({});

    const buyers = ['buyer-1', 'buyer-2', 'buyer-3', 'buyer-4', 'buyer-5'];
    const results = await Promise.allSettled(
      buyers.map((buyerId) =>
        OrderService.createOrder({
          productId,
          buyerId,
          paymentMethod: 'direct_upi',
          handoverOption: 'Doorstep Delivery'
        })
      )
    );

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];

    assert.strictEqual(fulfilled.length, 1);
    assert.strictEqual(rejected.length, 4);
    for (const err of rejected) {
      assert.match(err.reason.message, /no longer available/);
    }
  });

  it('restores product availability when Order.create fails mid-checkout', async () => {
    let available = true;

    (Product as any).findOne = () => ({
      populate: async () => ({
        _id: 'prod-rollback',
        price: 180,
        available: true,
        seller: { _id: 'seller-rb' }
      })
    });

    (Product as any).findOneAndUpdate = async (_filter: any, update: any) => {
      if (update?.$set?.available === false) {
        if (!available) return null;
        available = false;
        return { _id: 'prod-rollback', available: false };
      }
      if (update?.$set?.available === true) {
        available = true;
        return { _id: 'prod-rollback', available: true };
      }
      return null;
    };

    (Order as any).create = async () => {
      throw new Error('Simulated DB write failure');
    };

    await assert.rejects(
      () =>
        OrderService.createOrder({
          productId: 'prod-rollback',
          buyerId: 'buyer-rb',
          paymentMethod: 'cash_on_handover',
          handoverOption: 'Direct Pickup from Seller Flat'
        }),
      /Simulated DB write failure/
    );

    assert.strictEqual(available, true);
  });
});
