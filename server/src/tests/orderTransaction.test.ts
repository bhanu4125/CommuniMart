import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { createOrderAtomically, runWithTransaction } from '../modules/orders/orderTransaction';

describe('Atomic Order Creation with MongoDB Transactions', () => {
  const originalStartSession = mongoose.startSession;
  const originalProductFindOneAndUpdate = Product.findOneAndUpdate;
  const originalOrderCreate = Order.create;

  afterEach(() => {
    (mongoose as any).startSession = originalStartSession;
    Product.findOneAndUpdate = originalProductFindOneAndUpdate;
    Order.create = originalOrderCreate;
  });

  it('commits transaction and ends session after reserving product and creating order', async () => {
    let sessionEnded = false;
    let passedSession: any;

    (mongoose as any).startSession = async () => ({
      async withTransaction(fn: () => Promise<void>) {
        await fn();
      },
      async endSession() {
        sessionEnded = true;
      }
    });

    (Product as any).findOneAndUpdate = async (_f: any, _u: any, opts: any) => {
      passedSession = opts.session;
      return {
        _id: 'prod-tx-1',
        seller: 'seller-tx-1',
        price: 300
      };
    };

    (Order as any).create = async (docs: any[], opts: any) => {
      assert.strictEqual(opts.session, passedSession);
      return [{ _id: 'ord-tx-1', ...docs[0] }];
    };

    const order = await createOrderAtomically({
      productId: 'prod-tx-1',
      buyerId: 'buyer-tx-1',
      paymentMethod: 'direct_upi',
      handoverOption: 'Doorstep Delivery'
    });

    assert.strictEqual(order._id, 'ord-tx-1');
    assert.strictEqual(order.totalAmount, 300);
    assert.strictEqual(sessionEnded, true);
  });

  it('always ends session even when transaction work throws', async () => {
    let sessionEnded = false;
    (mongoose as any).startSession = async () => ({
      async withTransaction(fn: () => Promise<void>) {
        await fn();
      },
      async endSession() {
        sessionEnded = true;
      }
    });

    await assert.rejects(
      () =>
        runWithTransaction(async () => {
          throw new Error('Simulated write conflict');
        }),
      /Simulated write conflict/
    );
    assert.strictEqual(sessionEnded, true);
  });
});
