import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Community } from '../models/Community';

describe('Community Model & Tower/Flat Validation', () => {
  it('validates configured community and matches tower/flat patterns', async () => {
    const community = new Community({
      name: 'Green Meadows Gated Community',
      slug: 'green-meadows',
      city: 'Bengaluru',
      pincode: '560102',
      inviteCode: 'MEADOWS2026',
      towers: [
        { name: 'Tower A', code: 'A', totalFloors: 14, flatPattern: '^A-\\d{3,4}$' },
        { name: 'Villa Grove', code: 'V', totalFloors: 2, flatPattern: '^Villa\\s\\d{1,3}$' }
      ]
    });

    await assert.doesNotReject(() => community.validate());
    assert.strictEqual(community.isValidTowerAndFlat('Tower A', 'A-402'), true);
    assert.strictEqual(community.isValidTowerAndFlat('Villa Grove', 'Villa 12'), true);
    assert.strictEqual(community.isValidTowerAndFlat('Tower A', 'B-101'), false);
    assert.strictEqual(community.isValidTowerAndFlat('Tower Z', 'Z-101'), false);
  });

  it('rejects community without towers or invalid pincode', async () => {
    const invalid = new Community({
      name: 'Empty Society',
      slug: 'empty-society',
      city: 'Pune',
      pincode: '12',
      inviteCode: 'EMPTY26',
      towers: []
    });

    await assert.rejects(() => invalid.validate());
  });
});
