import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { ProductService } from '../modules/products/product.service';

describe('Wishlist Saved-Items / Favorites Toggle API', () => {
  const originalProductExists = Product.exists;
  const originalUserFindById = User.findById;
  const originalUserFindOneAndUpdate = User.findOneAndUpdate;
  const originalUserFindByIdAndUpdate = User.findByIdAndUpdate;

  afterEach(() => {
    Product.exists = originalProductExists;
    User.findById = originalUserFindById;
    User.findOneAndUpdate = originalUserFindOneAndUpdate;
    User.findByIdAndUpdate = originalUserFindByIdAndUpdate;
  });

  it('toggles a product into and out of user wishlist atomically', async () => {
    const productId = '507f1f77bcf86cd799439055';
    (Product as any).exists = async () => ({ _id: productId });

    (User as any).findById = () => ({
      select: async () => ({ wishlist: [] })
    });
    (User as any).findOneAndUpdate = (_cond: any, update: any) => ({
      select: async () => {
        assert.strictEqual(update.$addToSet.wishlist, productId);
        return { wishlist: [productId] };
      }
    });

    const added = await ProductService.toggleWishlist('user-1', productId);
    assert.strictEqual(added.saved, true);
    assert.deepStrictEqual(added.wishlist, [productId]);

    (User as any).findById = () => ({
      select: async () => ({ wishlist: [productId] })
    });
    (User as any).findOneAndUpdate = (_cond: any, update: any) => ({
      select: async () => {
        assert.strictEqual(update.$pull.wishlist, productId);
        return { wishlist: [] };
      }
    });

    const removed = await ProductService.toggleWishlist('user-1', productId);
    assert.strictEqual(removed.saved, false);
    assert.deepStrictEqual(removed.wishlist, []);
  });

  it('clears all saved wishlist items via clearWishlist', async () => {
    (User as any).findByIdAndUpdate = () => ({
      select: async () => ({ wishlist: [] })
    });
    const res = await ProductService.clearWishlist('user-1');
    assert.strictEqual(res.cleared, true);
    assert.deepStrictEqual(res.wishlist, []);
  });
});
