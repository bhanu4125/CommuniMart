import { UserRole } from '../types';

export interface RouteAccessInput {
  isAuthenticated: boolean;
  userRole?: UserRole;
  allowedRoles?: UserRole[];
  isPublicOnly?: boolean;
}

export type RouteDecision = { allow: true } | { allow: false; redirectTo: string };

export const resolveRouteAccess = ({
  isAuthenticated,
  userRole,
  allowedRoles,
  isPublicOnly = false
}: RouteAccessInput): RouteDecision => {
  if (isPublicOnly) {
    return isAuthenticated ? { allow: false, redirectTo: '/' } : { allow: true };
  }

  if (!isAuthenticated || !userRole) {
    return { allow: false, redirectTo: '/login' };
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return { allow: false, redirectTo: '/' };
  }

  return { allow: true };
};
