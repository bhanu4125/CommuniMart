import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { CartService } from '../modules/cart/cart.service';

describe('Cart Endpoints & Quantity Service', () => {
  const originalProductFindOne = Product.findOne;
  const originalProductFind = Product.find;
  const originalUserFindById = User.findById;
  const originalUserFindByIdAndUpdate = User.findByIdAndUpdate;

  afterEach(() => {
    Product.findOne = originalProductFindOne;
    Product.find = originalProductFind;
    User.findById = originalUserFindById;
    User.findByIdAndUpdate = originalUserFindByIdAndUpdate;
  });

  it('adds item, updates quantity, computes subtotal, and removes item', async () => {
    const productId = '507f1f77bcf86cd799439031';
    const userId = '507f1f77bcf86cd799439032';
    const sellerId = '507f1f77bcf86cd799439033';
    let cartIds: string[] = [];

    (Product as any).findOne = async () => ({
      _id: productId,
      seller: sellerId,
      price: 120,
      available: true
    });
    (Product as any).find = () => ({
      lean: async () => (cartIds.includes(productId) ? [{ _id: productId, price: 120 }] : [])
    });
    (User as any).findByIdAndUpdate = async (_id: string, update: any) => {
      if (update.$addToSet?.cart && !cartIds.includes(update.$addToSet.cart)) {
        cartIds.push(update.$addToSet.cart);
      }
      if (update.$pull?.cart) {
        cartIds = cartIds.filter((id) => id !== update.$pull.cart);
      }
      return { cart: cartIds };
    };
    (User as any).findById = () => ({
      select: async () => ({ cart: cartIds })
    });

    const added = await CartService.addItem(userId, productId, 2);
    assert.strictEqual(added.itemCount, 2);
    assert.strictEqual(added.subtotal, 240);

    const updated = await CartService.updateQuantity(userId, productId, 4);
    assert.strictEqual(updated.itemCount, 4);
    assert.strictEqual(updated.subtotal, 480);

    const removed = await CartService.removeItem(userId, productId);
    assert.strictEqual(removed.itemCount, 0);
    assert.strictEqual(removed.subtotal, 0);
  });
});
