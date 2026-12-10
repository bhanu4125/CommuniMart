import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import app from '../app';
import { GroupBuy } from '../models/GroupBuy';
import { Order } from '../models/Order';
import { User } from '../models/User';
import { signToken } from '../utils/jwt';

describe('Community GroupBuy Threshold & Review Integration Tests', () => {
  let server: http.Server;
  let baseUrl: string;

  const originalGroupBuyFindById = GroupBuy.findById;
  const originalOrderFindById = Order.findById;
  const originalOrderFindOneAndUpdate = Order.findOneAndUpdate;
  const originalUserFindById = User.findById;

  before(async () => {
    server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Failed to bind test HTTP server');
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(() => {
    GroupBuy.findById = originalGroupBuyFindById;
    Order.findById = originalOrderFindById;
    Order.findOneAndUpdate = originalOrderFindOneAndUpdate;
    User.findById = originalUserFindById;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  });

  it('returns evaluated tier discount and effective price via GET /api/group-buys/:id/pricing', async () => {
    (GroupBuy as any).findById = () => ({
      lean: async () => ({
        _id: '507f1f77bcf86cd799439091',
        basePrice: 800,
        currentUnits: 10,
        targetUnits: 10,
        tiers: [
          { minUnits: 5, discountPercent: 10 },
          { minUnits: 10, discountPercent: 25 }
        ]
      })
    });

    const res = await fetch(`${baseUrl}/api/group-buys/507f1f77bcf86cd799439091/pricing`);
    assert.strictEqual(res.status, 200);
    const body = (await res.json()) as { success: boolean; data: any };
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.thresholdReached, true);
    assert.strictEqual(body.data.unlockedDiscountPercent, 25);
    assert.strictEqual(body.data.effectiveUnitPrice, 600);
  });

  it('rejects duplicate review submission on already-reviewed completed order via HTTP', async () => {
    const buyerId = '507f1f77bcf86cd799439092';
    (User as any).findById = () => ({
      select: async () => ({
        _id: buyerId,
        role: 'resident',
        verificationStatus: 'verified',
        tokenVersion: 0,
        isSuspended: false
      })
    });
    (Order as any).findOneAndUpdate = async () => null;
    (Order as any).findById = async () => ({
      _id: '507f1f77bcf86cd799439093',
      buyer: buyerId,
      seller: '507f1f77bcf86cd799439094',
      status: 'Completed',
      review: { rating: 5, comment: 'Already reviewed' }
    });

    const token = signToken(buyerId, 0);
    const res = await fetch(`${baseUrl}/api/orders/507f1f77bcf86cd799439093/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ rating: 5, comment: 'Second attempt' })
    });

    assert.strictEqual(res.status, 400);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.strictEqual(body.success, false);
    assert.match(body.message, /already been reviewed/i);
  });
});
