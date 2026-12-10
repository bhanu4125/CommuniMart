import React, { useEffect } from 'react';
import { useAuthStore } from '../stores/useAuthStore';
import { UserRole } from '../types';

interface GuardProps {
  redirectTo?: string;
  onRedirect?: (path: string) => void;
  children?: React.ReactNode;
}

const RedirectEffect: React.FC<{ to: string; onRedirect?: (path: string) => void }> = ({
  to,
  onRedirect
}) => {
  useEffect(() => {
    if (onRedirect) {
      onRedirect(to);
    } else if (typeof window !== 'undefined' && window.location.pathname !== to) {
      window.history.replaceState(null, '', to);
    }
  }, [to, onRedirect]);

  return null;
};

export const PublicOnlyRoute: React.FC<GuardProps> = ({
  redirectTo = '/',
  onRedirect,
  children
}) => {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return null;
  return user ? <RedirectEffect to={redirectTo} onRedirect={onRedirect} /> : <>{children}</>;
};

export const ProtectedRoute: React.FC<GuardProps> = ({
  redirectTo = '/login',
  onRedirect,
  children
}) => {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return null;
  return user ? <>{children}</> : <RedirectEffect to={redirectTo} onRedirect={onRedirect} />;
};

export const RoleRoute: React.FC<
  GuardProps & {
    allowedRoles: UserRole[];
    fallbackPath?: string;
  }
> = ({ allowedRoles, fallbackPath = '/', onRedirect, children }) => {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return null;
  if (!user) return <RedirectEffect to="/login" onRedirect={onRedirect} />;
  if (!allowedRoles.includes(user.role)) {
    return <RedirectEffect to={fallbackPath} onRedirect={onRedirect} />;
  }
  return <>{children}</>;
};
