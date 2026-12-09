import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { productListQuerySchema, ProductService } from '../modules/products/product.service';

describe('Community-Scoped Product CRUD & Queries', () => {
  const originalFind = Product.find;

  afterEach(() => {
    Product.find = originalFind;
  });

  it('validates optional communityId ObjectId in productListQuerySchema', () => {
    const valid = productListQuerySchema.safeParse({
      communityId: '507f1f77bcf86cd799439011',
      category: 'Fresh Home Bakes & Meals'
    });
    assert.strictEqual(valid.success, true);

    const invalid = productListQuerySchema.safeParse({
      communityId: 'not-an-objectid'
    });
    assert.strictEqual(invalid.success, false);
  });

  it('passes communityId filter to Product.find in listProducts', async () => {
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
        lean: async () => []
      };
    };

    const communityId = '507f1f77bcf86cd799439099';
    const result = await ProductService.listProducts({ communityId });
    assert.strictEqual(capturedFilter?.communityId, communityId);
    assert.deepStrictEqual(result.products, []);
  });
});
