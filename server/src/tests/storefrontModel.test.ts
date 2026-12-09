import { describe, it } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { Category } from '../models/Category';
import { Storefront } from '../models/Storefront';

describe('Category & Storefront Schemas', () => {
  it('validates Category with metadata and community scoping', async () => {
    const category = new Category({
      name: 'Fresh Home Bakes',
      slug: 'fresh-home-bakes',
      description: 'Artisanal sourdough, cakes, and snacks',
      icon: 'UtensilsCrossed',
      communityId: new mongoose.Types.ObjectId(),
      sortOrder: 1
    });

    await assert.doesNotReject(() => category.validate());
    assert.strictEqual(category.active, true);
  });

  it('validates Storefront for a neighborhood vendor and enforces rating bounds', async () => {
    const storefront = new Storefront({
      owner: new mongoose.Types.ObjectId(),
      communityId: new mongoose.Types.ObjectId(),
      name: "Priya's Sourdough Kitchen",
      slug: 'priyas-sourdough-kitchen',
      tagline: 'Baked fresh every Saturday morning in Tower A',
      categories: ['Fresh Home Bakes & Meals'],
      block: 'Tower A',
      upiId: 'priya@okaxis'
    });

    await assert.doesNotReject(() => storefront.validate());
    assert.strictEqual(storefront.isOpen, true);
    assert.strictEqual(storefront.rating, 5.0);

    storefront.rating = 6;
    await assert.rejects(() => storefront.validate());
  });
});
