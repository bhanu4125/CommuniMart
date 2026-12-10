import { UserRole } from '../types';

export interface RouteDescriptor {
  path: string;
  label: string;
  access: 'public' | 'authenticated' | 'role';
  roles?: UserRole[];
}

export const APP_ROUTES: RouteDescriptor[] = [
  { path: '/login', label: 'Sign In', access: 'public' },
  { path: '/', label: 'Marketplace', access: 'authenticated' },
  { path: '/notices', label: 'Notice Board', access: 'authenticated' },
  { path: '/orders', label: 'Orders & Handover', access: 'authenticated' },
  { path: '/messages', label: 'Direct Chat', access: 'authenticated' },
  { path: '/profile', label: 'Resident Hub', access: 'authenticated' },
  {
    path: '/seller',
    label: 'Seller Studio',
    access: 'role',
    roles: ['verified_seller', 'committee_admin']
  },
  {
    path: '/admin',
    label: 'Committee Admin',
    access: 'role',
    roles: ['committee_admin']
  }
];
