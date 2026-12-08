import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProductSchema, updateProductSchema } from '../modules/products/product.validation';
import { productListQuerySchema } from '../modules/products/product.service';

const product = {
  title: 'Desk lamp',
  description: 'Working desk lamp in good condition',
  category: 'Home & Furniture',
  listingMode: 'sell',
  price: 250,
  images: ['https://example.com/lamp.png']
};

describe('product input validation', () => {
  it('accepts a valid listing and rejects server-controlled fields', () => {
    assert.equal(createProductSchema.safeParse(product).success, true);
    assert.equal(createProductSchema.safeParse({ ...product, seller: 'forged-id' }).success, false);
  });

  it('rejects invalid prices and image lists', () => {
    assert.equal(createProductSchema.safeParse({ ...product, price: -1 }).success, false);
    assert.equal(
      createProductSchema.safeParse({
        ...product,
        images: Array(11).fill('https://example.com/a.png')
      }).success,
      false
    );
  });

  it('requires an allowed field in an update payload', () => {
    assert.equal(updateProductSchema.safeParse({}).success, false);
    assert.equal(updateProductSchema.safeParse({ seller: 'forged-id' }).success, false);
    assert.equal(updateProductSchema.safeParse({ status: 'sold' }).success, true);
  });

  it('validates filters and parses bounded pagination inputs', () => {
    const parsed = productListQuerySchema.safeParse({
      sortBy: 'price_asc',
      minPrice: '50',
      maxPrice: '500',
      limit: '24'
    });
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.minPrice, 50);
      assert.equal(parsed.data.limit, 24);
    }
    assert.equal(productListQuerySchema.safeParse({ sortBy: 'random' }).success, false);
    assert.equal(productListQuerySchema.safeParse({ limit: '-1' }).success, false);
  });
});
