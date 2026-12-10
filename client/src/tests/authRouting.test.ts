import { describe, it } from 'node:test';
import assert from 'node:assert';
import { resolveRouteAccess } from '../routes/accessPolicy';

describe('Client Auth Flow & Protected Route Redirects', () => {
  it('redirects unauthenticated visitors on protected routes to /login', () => {
    const decision = resolveRouteAccess({ isAuthenticated: false });
    assert.deepStrictEqual(decision, { allow: false, redirectTo: '/login' });
  });

  it('redirects authenticated users away from public-only /login to /', () => {
    const decision = resolveRouteAccess({
      isAuthenticated: true,
      userRole: 'resident',
      isPublicOnly: true
    });
    assert.deepStrictEqual(decision, { allow: false, redirectTo: '/' });
  });

  it('enforces role-based redirects for admin and seller routes', () => {
    const denied = resolveRouteAccess({
      isAuthenticated: true,
      userRole: 'resident',
      allowedRoles: ['committee_admin']
    });
    assert.deepStrictEqual(denied, { allow: false, redirectTo: '/' });

    const allowed = resolveRouteAccess({
      isAuthenticated: true,
      userRole: 'committee_admin',
      allowedRoles: ['committee_admin']
    });
    assert.deepStrictEqual(allowed, { allow: true });
  });
});
