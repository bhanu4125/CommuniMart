import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import { UserRole } from '../types';

export const PublicOnlyRoute: React.FC<{ redirectTo?: string }> = ({ redirectTo = '/' }) => {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return null;
  return user ? <Navigate to={redirectTo} replace /> : <Outlet />;
};

export const ProtectedRoute: React.FC<{ redirectTo?: string }> = ({ redirectTo = '/login' }) => {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return null;
  return user ? <Outlet /> : <Navigate to={redirectTo} replace />;
};

export const RoleRoute: React.FC<{
  allowedRoles: UserRole[];
  fallbackPath?: string;
}> = ({ allowedRoles, fallbackPath = '/' }) => {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to={fallbackPath} replace />;
  return <Outlet />;
};
