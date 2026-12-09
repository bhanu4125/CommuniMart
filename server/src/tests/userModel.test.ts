import { describe, it } from 'node:test';
import assert from 'node:assert';
import bcrypt from 'bcryptjs';
import { User, USER_ROLES } from '../models/User';

describe('User Model & Roles', () => {
  it('supports resident, verified_seller, committee_admin, and delivery roles', () => {
    assert.deepStrictEqual([...USER_ROLES], [
      'resident',
      'verified_seller',
      'committee_admin',
      'delivery'
    ]);
  });

  it('validates User instance with delivery role and compares password hash', async () => {
    const passwordHash = await bcrypt.hash('secret123', 4);
    const user = new User({
      name: 'Rohan Kumar',
      email: 'rohan@communimart.local',
      passwordHash,
      phone: '+919876543210',
      role: 'delivery',
      block: 'Tower A',
      flatNumber: 'A-102'
    });

    await assert.doesNotReject(() => user.validate());
    assert.strictEqual(user.tokenVersion, 0);
    assert.strictEqual(user.isActive, true);
    assert.strictEqual(await user.comparePassword('secret123'), true);
    assert.strictEqual(await user.comparePassword('wrong'), false);
  });
});
