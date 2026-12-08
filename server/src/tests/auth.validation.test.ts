import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { loginSchema, profileSchema, registerSchema } from '../modules/auth/auth.validation';

const validRegistration = {
  name: 'Resident Example',
  email: 'resident@example.com',
  password: 'ResidentPassword123',
  phone: '+1 555 123 4567',
  block: 'Tower A',
  flatNumber: 'A-402'
};

describe('authentication input validation', () => {
  it('requires a strong registration password and does not permit caller-selected roles', () => {
    assert.equal(
      registerSchema.safeParse({ ...validRegistration, password: 'password123' }).success,
      false
    );

    const result = registerSchema.safeParse({
      ...validRegistration,
      role: 'committee_admin'
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal('role' in result.data, false);
    }
  });

  it('only accepts HTTPS avatar URLs and known profile properties', () => {
    assert.equal(
      profileSchema.safeParse({ avatar: 'http://example.com/avatar.png' }).success,
      false
    );
    assert.equal(
      profileSchema.safeParse({ avatar: 'https://example.com/avatar.png' }).success,
      true
    );
    assert.equal(profileSchema.safeParse({ role: 'committee_admin' }).success, false);
  });

  it('requires a valid email and non-empty password for login', () => {
    assert.equal(
      loginSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success,
      false
    );
    assert.equal(
      loginSchema.safeParse({ email: 'resident@example.com', password: 'secret' }).success,
      true
    );
  });
});
