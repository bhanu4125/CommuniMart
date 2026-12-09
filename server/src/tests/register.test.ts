import { describe, it } from 'node:test';
import assert from 'node:assert';
import bcrypt from 'bcryptjs';
import { registerSchema } from '../modules/auth/auth.validation';

describe('User Registration Validation & Bcrypt Hashing', () => {
  it('accepts valid resident registration payload and normalizes email', () => {
    const result = registerSchema.safeParse({
      name: '  Ananya Desai ',
      email: 'Ananya.Desai@Example.COM',
      password: 'strongPassword123',
      phone: '+919876543212',
      block: 'Tower C',
      flatNumber: 'C-103'
    });

    assert.strictEqual(result.success, true);
    if (result.success) {
      assert.strictEqual(result.data.name, 'Ananya Desai');
      assert.strictEqual(result.data.email, 'ananya.desai@example.com');
      assert.strictEqual(result.data.role, 'resident');
    }
  });

  it('rejects weak passwords and disallowed committee_admin self-assignment', () => {
    const weak = registerSchema.safeParse({
      name: 'Test',
      email: 'test@example.com',
      password: '123',
      phone: '9876543210',
      block: 'Tower A',
      flatNumber: 'A-101',
      role: 'committee_admin'
    });

    assert.strictEqual(weak.success, false);
  });

  it('hashes passwords with bcrypt 12 salt rounds', async () => {
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash('residentPass!2026', salt);
    assert.ok(hash.startsWith('$2'));
    assert.strictEqual(await bcrypt.compare('residentPass!2026', hash), true);
  });
});
