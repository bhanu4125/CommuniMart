import { describe, it } from 'node:test';
import assert from 'node:assert';
import { addressUpdateSchema } from '../modules/auth/auth.validation';

describe('Profile & Flat/Tower Address Update Validation', () => {
  it('accepts valid tower, flatNumber, phase, and privacy toggle updates', () => {
    const parsed = addressUpdateSchema.safeParse({
      phase: 'Phase 2 - Cedar Enclave',
      block: 'Tower B',
      flatNumber: 'B-804',
      hideFlatNumber: true
    });

    assert.strictEqual(parsed.success, true);
    if (parsed.success) {
      assert.strictEqual(parsed.data.block, 'Tower B');
      assert.strictEqual(parsed.data.flatNumber, 'B-804');
      assert.strictEqual(parsed.data.hideFlatNumber, true);
    }
  });

  it('rejects empty block/flatNumber or unexpected role fields', () => {
    const missingBlock = addressUpdateSchema.safeParse({
      block: '   ',
      flatNumber: 'A-101'
    });
    assert.strictEqual(missingBlock.success, false);

    const extraRoleField = addressUpdateSchema.safeParse({
      block: 'Tower A',
      flatNumber: 'A-101',
      role: 'committee_admin'
    });
    assert.strictEqual(extraRoleField.success, false);
  });
});
