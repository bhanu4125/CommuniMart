import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { Product } from '../models/Product';
import { ProductService } from '../modules/products/product.service';

describe('Neighborhood Home-Chef & Resident Sellers Directory', () => {
  const originalAggregate = Product.aggregate;

  afterEach(() => {
    Product.aggregate = originalAggregate;
  });

  it('aggregates active sellers by block/category and masks hidden flat numbers', async () => {
    let capturedPipeline: any[] = [];
    (Product as any).aggregate = async (pipeline: any[]) => {
      capturedPipeline = pipeline;
      return [
        {
          _id: 'seller-1',
          name: 'Priya Sharma',
          block: 'Tower A',
          flatNumber: 'A-402',
          hideFlatNumber: true,
          activeListingsCount: 3,
          categories: ['Fresh Home Bakes & Meals']
        },
        {
          _id: 'seller-2',
          name: 'Vikram Malhotra',
          block: 'Tower B',
          flatNumber: 'B-101',
          hideFlatNumber: false,
          activeListingsCount: 2,
          categories: ['Fresh Home Bakes & Meals']
        }
      ];
    };

    const sellers = await ProductService.listNeighborhoodSellers({
      block: 'Tower A',
      category: 'Fresh Home Bakes & Meals'
    });

    assert.strictEqual(capturedPipeline[0].$match.block, 'Tower A');
    assert.strictEqual(capturedPipeline[0].$match.category, 'Fresh Home Bakes & Meals');
    assert.strictEqual(sellers[0].flatNumber, 'Masked for Privacy (Revealed after order)');
    assert.strictEqual(sellers[1].flatNumber, 'B-101');
  });
});
