import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { ProductService } from '../modules/products/product.service';

describe('Product Text Index Search & Price-Range Filters', () => {
  const originalFind = Product.find;

  afterEach(() => {
    Product.find = originalFind;
  });

  it('builds $text query with textScore sorting and price bounds', async () => {
    let capturedFilter: Record<string, any> | undefined;
    let capturedProjection: Record<string, any> | undefined;
    let capturedSort: Record<string, any> | undefined;

    (Product as any).find = (filter: Record<string, any>, projection?: Record<string, any>) => {
      capturedFilter = filter;
      capturedProjection = projection;
      return {
        populate() {
          return this;
        },
        sort(s: Record<string, any>) {
          capturedSort = s;
          return this;
        },
        limit() {
          return this;
        },
        lean: async () => []
      };
    };

    await ProductService.listProducts({
      search: 'sourdough',
      minPrice: 150,
      maxPrice: 400
    });

    assert.deepStrictEqual(capturedFilter?.$text, { $search: 'sourdough' });
    assert.deepStrictEqual(capturedFilter?.price, { $gte: 150, $lte: 400 });
    assert.deepStrictEqual(capturedProjection, { score: { $meta: 'textScore' } });
    assert.deepStrictEqual(capturedSort?.score, { $meta: 'textScore' });
  });

  it('rejects inverted price ranges where minPrice > maxPrice', async () => {
    await assert.rejects(
      () => ProductService.listProducts({ minPrice: 500, maxPrice: 100 }),
      /Invalid price range/
    );
  });
});
