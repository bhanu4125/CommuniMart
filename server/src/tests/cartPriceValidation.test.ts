import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { validateAndPriceCart } from '../modules/cart/cartValidation';

describe('Server-Side Cart Price Recalculation & Stock Validation', () => {
  const originalFind = Product.find;

  afterEach(() => {
    Product.find = originalFind;
  });

  it('recalculates authoritative prices from DB and flags stock shortages', async () => {
    (Product as any).find = () => ({
      lean: async () => [
        {
          _id: 'p1',
          title: 'Country Sourdough',
          price: 250,
          listingMode: 'sell',
          available: true,
          status: 'active',
          stock: 3,
          seller: 'seller-1'
        },
        {
          _id: 'p2',
          title: 'Free Basil Cuttings',
          price: 999,
          listingMode: 'giveaway',
          available: true,
          status: 'active',
          stock: 1,
          seller: 'seller-2'
        }
      ]
    });

    const ok = await validateAndPriceCart(
      [
        { productId: 'p1', quantity: 2 },
        { productId: 'p2', quantity: 1 }
      ],
      'buyer-1'
    );

    assert.strictEqual(ok.valid, true);
    assert.strictEqual(ok.subtotal, 500);
    assert.strictEqual(ok.items[1].unitPrice, 0);

    const shortage = await validateAndPriceCart([{ productId: 'p1', quantity: 5 }], 'buyer-1');
    assert.strictEqual(shortage.valid, false);
    assert.match(shortage.issues[0].reason, /Only 3 unit\(s\) remaining/);
  });
});
