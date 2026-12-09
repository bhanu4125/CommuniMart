import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { ProductService } from '../modules/products/product.service';

describe('Catalog Pagination, Sorting & Category Filtering', () => {
  const originalFind = Product.find;

  afterEach(() => {
    Product.find = originalFind;
  });

  it('applies multi-category filtering, sorting, and offset skip for page > 1', async () => {
    let capturedFilter: Record<string, any> | undefined;
    let capturedSort: Record<string, any> | undefined;
    let capturedSkip: number | undefined;
    let capturedLimit: number | undefined;

    (Product as any).find = (filter: Record<string, any>) => {
      capturedFilter = filter;
      return {
        populate() {
          return this;
        },
        sort(s: Record<string, any>) {
          capturedSort = s;
          return this;
        },
        skip(n: number) {
          capturedSkip = n;
          return this;
        },
        limit(n: number) {
          capturedLimit = n;
          return this;
        },
        lean: async () => []
      };
    };

    await ProductService.listProducts({
      categories: 'Fresh Home Bakes & Meals, Garden & Plants',
      sortBy: 'price_asc',
      page: 3,
      limit: 10
    });

    assert.deepStrictEqual(capturedFilter?.category, {
      $in: ['Fresh Home Bakes & Meals', 'Garden & Plants']
    });
    assert.deepStrictEqual(capturedSort, { price: 1, _id: -1 });
    assert.strictEqual(capturedSkip, 20);
    assert.strictEqual(capturedLimit, 11);
  });

  it('rejects invalid page numbers and clamps limit at 100', async () => {
    await assert.rejects(
      () => ProductService.listProducts({ page: 0 }),
      /Product page number must be a positive integer/
    );

    let capturedLimit: number | undefined;
    (Product as any).find = () => ({
      populate() {
        return this;
      },
      sort() {
        return this;
      },
      skip() {
        return this;
      },
      limit(n: number) {
        capturedLimit = n;
        return this;
      },
      lean: async () => []
    });

    await ProductService.listProducts({ limit: 500 });
    assert.strictEqual(capturedLimit, 101);
  });
});
