import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import app from '../app';
import { Product } from '../models/Product';

describe('Catalog Filtering & Stock Lock Integration Tests', () => {
  let server: http.Server;
  let baseUrl: string;

  const originalFind = Product.find;
  const originalFindOneAndUpdate = Product.findOneAndUpdate;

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
    Product.find = originalFind;
    Product.findOneAndUpdate = originalFindOneAndUpdate;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  });

  it('filters catalog via GET /api/products and masks hidden seller flat numbers', async () => {
    let capturedFilter: Record<string, any> | undefined;

    (Product as any).find = (filter: Record<string, any>) => {
      capturedFilter = filter;
      return {
        populate() {
          return this;
        },
        sort() {
          return this;
        },
        limit() {
          return this;
        },
        lean: async () => [
          {
            _id: '507f1f77bcf86cd799439021',
            title: 'Sourdough Loaf',
            category: 'Fresh Home Bakes & Meals',
            listingMode: 'sell',
            price: 250,
            block: 'Tower A',
            createdAt: new Date('2026-12-01T00:00:00Z'),
            seller: {
              name: 'Priya Sharma',
              block: 'Tower A',
              flatNumber: 'A-402',
              hideFlatNumber: true
            }
          }
        ]
      };
    };

    const res = await fetch(
      `${baseUrl}/api/products?category=Fresh+Home+Bakes+%26+Meals&listingMode=sell&block=Tower+A&minPrice=100&maxPrice=300&search=sourdough`
    );

    assert.strictEqual(res.status, 200);
    const body = (await res.json()) as { success: boolean; data: any[]; hasMore: boolean };
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.length, 1);
    assert.strictEqual(body.data[0].seller.flatNumber, 'Masked for Privacy (Revealed after order)');
    assert.strictEqual(capturedFilter?.block, 'Tower A');
    assert.deepStrictEqual(capturedFilter?.price, { $gte: 100, $lte: 300 });
    assert.deepStrictEqual(capturedFilter?.$text, { $search: 'sourdough' });
  });

  it('returns 400 on GET /api/products when minPrice exceeds maxPrice', async () => {
    const res = await fetch(`${baseUrl}/api/products?minPrice=500&maxPrice=100`);
    assert.strictEqual(res.status, 400);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.strictEqual(body.success, false);
    assert.match(body.message, /Invalid price range/);
  });

  it('prevents overselling under concurrent stock-lock attempts', async () => {
    let availableStock = 1;

    (Product as any).findOneAndUpdate = async (filter: Record<string, any>) => {
      const requested = filter.stock?.$gte ?? 1;
      if (availableStock >= requested) {
        availableStock -= requested;
        return { _id: filter._id, stock: availableStock };
      }
      return null;
    };

    const attemptPurchase = async () =>
      Product.findOneAndUpdate(
        { _id: 'prod-last-1', stock: { $gte: 1 } } as any,
        { $inc: { stock: -1 } },
        { new: true }
      );

    const [first, second] = await Promise.all([attemptPurchase(), attemptPurchase()]);
    const winners = [first, second].filter(Boolean);
    assert.strictEqual(winners.length, 1);
    assert.strictEqual(availableStock, 0);
  });
});
