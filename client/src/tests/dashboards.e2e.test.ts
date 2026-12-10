import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceOrderStage,
  createSellerListing,
  FulfillmentOrderRecord,
  SellerProductRecord
} from '../lib/dashboardWorkflows.js';

test('seller creates listing and fulfills incoming resident order end-to-end', () => {
  const catalog: SellerProductRecord[] = [];
  const listing = createSellerListing(catalog, {
    title: 'Homemade Sourdough Loaf',
    category: 'Fresh Home Bakes & Meals',
    price: 220,
    stock: 4
  });

  assert.equal(catalog.length, 1);
  assert.equal(listing.stock, 4);

  const order: FulfillmentOrderRecord = {
    id: 'ord-101',
    productId: listing.id,
    buyerFlat: 'B-402',
    quantity: 2,
    stage: 'Requested'
  };

  advanceOrderStage(order, 'Accepted by Neighbor', catalog);
  assert.equal(order.stage, 'Accepted by Neighbor');
  assert.equal(listing.stock, 2);

  advanceOrderStage(order, 'Ready for Handover', catalog);
  assert.equal(order.stage, 'Ready for Handover');

  advanceOrderStage(order, 'Completed', catalog);
  assert.equal(order.stage, 'Completed');
});

test('prevents invalid stage skipping and overselling stock', () => {
  const catalog: SellerProductRecord[] = [];
  const listing = createSellerListing(catalog, {
    title: 'Organic Mint Pot',
    category: 'Garden & Plants',
    price: 90,
    stock: 1
  });

  const order: FulfillmentOrderRecord = {
    id: 'ord-102',
    productId: listing.id,
    buyerFlat: 'A-105',
    quantity: 2,
    stage: 'Requested'
  };

  assert.throws(() => advanceOrderStage(order, 'Completed', catalog), /Invalid transition/);
  assert.throws(
    () => advanceOrderStage(order, 'Accepted by Neighbor', catalog),
    /Insufficient stock/
  );
});
