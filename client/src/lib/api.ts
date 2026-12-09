import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import {
  IUser,
  IProduct,
  IOrder,
  IMessage,
  INotice,
  IOffer,
  INotification,
  IBlockedUser,
  UserRole
} from '../types';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercept to add token if in localStorage
api.interceptors.request.use((config) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.delete('Content-Type');
  }
  const token = localStorage.getItem('communimart_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };
let refreshRequest: Promise<string> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as RetryConfig | undefined;
    const requestUrl = config?.url || '';
    if (
      error.response?.status !== 401 ||
      !config ||
      config._retry ||
      /\/auth\/(login|admin-login|resident-login|register|demo-login|refresh|password\/)/.test(
        requestUrl
      )
    ) {
      return Promise.reject(error);
    }

    config._retry = true;
    try {
      if (!refreshRequest) {
        refreshRequest = api
          .post<{ success: boolean; token: string }>('/auth/refresh')
          .then((response) => {
            localStorage.setItem('communimart_token', response.data.token);
            return response.data.token;
          })
          .finally(() => {
            refreshRequest = null;
          });
      }
      const token = await refreshRequest;
      config.headers.Authorization = `Bearer ${token}`;
      return api(config);
    } catch (refreshError) {
      localStorage.removeItem('communimart_token');
      window.dispatchEvent(new Event('communimart:session-expired'));
      return Promise.reject(refreshError);
    }
  }
);

export const authAPI = {
  me: () => api.get<{ success: boolean; user: IUser }>('/auth/me'),
  login: (data: any) =>
    api.post<{ success: boolean; user: IUser; token: string }>('/auth/login', data),
  adminLogin: (data: any) =>
    api.post<{ success: boolean; user: IUser; token: string; portal: string }>(
      '/auth/admin-login',
      data
    ),
  residentLogin: (data: any) =>
    api.post<{ success: boolean; user: IUser; token: string; portal: string }>(
      '/auth/resident-login',
      data
    ),
  register: (data: any) =>
    api.post<{ success: boolean; user: IUser; token: string }>('/auth/register', data),
  demoLogin: (role: UserRole) =>
    api.post<{ success: boolean; user: IUser; token: string }>('/auth/demo-login', { role }),
  refresh: () => api.post<{ success: boolean; token: string }>('/auth/refresh'),
  requestPasswordReset: (email: string) =>
    api.post<{ success: boolean; message: string }>('/auth/password/forgot', { email }),
  resetPassword: (token: string, password: string) =>
    api.post<{ success: boolean; message: string }>('/auth/password/reset', { token, password }),
  logout: () => api.post('/auth/logout'),
  updateProfile: (data: Partial<IUser>) =>
    api.put<{ success: boolean; user: IUser }>('/auth/profile', data)
};

export const productsAPI = {
  list: (params?: any) =>
    api.get<{
      success: boolean;
      count: number;
      data: IProduct[];
      nextCursor: string | null;
    }>('/products', { params }),
  getById: (id: string) => api.get<{ success: boolean; data: IProduct }>(`/products/${id}`),
  create: (data: any) => api.post<{ success: boolean; data: IProduct }>('/products', data),
  update: (id: string, data: any) =>
    api.put<{ success: boolean; data: IProduct }>(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  toggleAvailability: (id: string) =>
    api.patch<{ success: boolean; data: IProduct }>(`/products/${id}/toggle-availability`),
  getWishlist: () =>
    api.get<{ success: boolean; count: number; data: IProduct[] }>('/products/wishlist'),
  toggleWishlist: (id: string) =>
    api.patch<{ success: boolean; data: { saved: boolean; wishlist: string[] } }>(
      `/products/${id}/wishlist`
    ),
  getCart: () => api.get<{ success: boolean; count: number; data: IProduct[] }>('/products/cart'),
  addToCart: (id: string) => api.post<{ success: boolean; data: string[] }>(`/products/cart/${id}`),
  removeFromCart: (id: string) =>
    api.delete<{ success: boolean; data: string[] }>(`/products/cart/${id}`),
  getRecentlyViewed: () =>
    api.get<{ success: boolean; count: number; data: IProduct[] }>('/products/recently-viewed'),
  recordRecentlyViewed: (id: string) => api.post(`/products/${id}/viewed`),
  uploadImages: (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    return api.post<{ success: boolean; data: string[] }>('/products/images', formData);
  }
};

export const ordersAPI = {
  create: (data: any) => api.post<{ success: boolean; data: IOrder }>('/orders', data),
  getMyOrders: () =>
    api.get<{ success: boolean; count: number; data: IOrder[] }>('/orders/my-orders'),
  getById: (id: string) => api.get<{ success: boolean; data: IOrder }>(`/orders/${id}`),
  updateStatus: (id: string, status: string, note?: string) =>
    api.patch<{ success: boolean; data: IOrder }>(`/orders/${id}/status`, { status, note }),
  confirmPayment: (id: string, upiReference?: string) =>
    api.patch<{ success: boolean; data: IOrder }>(`/orders/${id}/pay`, { upiReference }),
  submitReview: (id: string, data: { rating: number; comment: string; badgesAwarded: string[] }) =>
    api.post<{ success: boolean; data: IOrder }>(`/orders/${id}/review`, data)
};

export const offersAPI = {
  list: () => api.get<{ success: boolean; count: number; data: IOffer[] }>('/offers'),
  create: (productId: string, amount: number, message?: string) =>
    api.post<{ success: boolean; data: IOffer }>('/offers', { productId, amount, message }),
  respond: (
    id: string,
    data:
      | { action: 'counter'; amount: number; message?: string }
      | { action: 'accept' | 'reject' | 'withdraw'; message?: string }
  ) => api.patch<{ success: boolean; data: IOffer }>(`/offers/${id}/respond`, data)
};

export const chatAPI = {
  getConversations: () => api.get<{ success: boolean; data: any[] }>('/chat/conversations'),
  getMessages: (contactId: string, productId?: string) =>
    api.get<{ success: boolean; data: IMessage[] }>(`/chat/messages/${contactId}`, {
      params: { productId }
    }),
  sendMessage: (data: {
    recipientId: string;
    text: string;
    productId?: string;
    orderId?: string;
    isQuickReply?: boolean;
  }) => api.post<{ success: boolean; data: IMessage }>('/chat/messages', data),
  listBlockedUsers: () => api.get<{ success: boolean; data: IBlockedUser[] }>('/chat/blocks'),
  blockUser: (userId: string) => api.post(`/chat/blocks/${userId}`),
  unblockUser: (userId: string) => api.delete(`/chat/blocks/${userId}`)
};

export const notificationsAPI = {
  list: () =>
    api.get<{ success: boolean; unreadCount: number; data: INotification[] }>('/notifications'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all')
};

export const noticesAPI = {
  list: (category?: string) =>
    api.get<{ success: boolean; count: number; data: INotice[] }>('/notices', {
      params: { category }
    }),
  create: (data: any) => api.post<{ success: boolean; data: INotice }>('/notices', data),
  toggleResolve: (id: string) =>
    api.patch<{ success: boolean; data: INotice }>(`/notices/${id}/resolve`)
};

export const adminAPI = {
  getStats: () => api.get<{ success: boolean; data: any }>('/admin/stats'),
  getResidents: () =>
    api.get<{ success: boolean; count: number; data: IUser[] }>('/admin/residents'),
  updateResident: (id: string, data: any) =>
    api.patch<{ success: boolean; data: IUser }>(`/admin/residents/${id}`, data),
  listCategories: () => api.get<{ success: boolean; data: ICategory[] }>('/categories/admin/all'),
  createCategory: (data: { name: string; sortOrder?: number }) =>
    api.post<{ success: boolean; data: ICategory }>('/categories', data),
  updateCategory: (id: string, data: Partial<Pick<ICategory, 'name' | 'sortOrder' | 'active'>>) =>
    api.patch<{ success: boolean; data: ICategory }>(`/categories/${id}`, data),
  deleteCategory: (id: string) =>
    api.delete<{ success: boolean; data: ICategory }>(`/categories/${id}`)
};

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  active: boolean;
  sortOrder: number;
}

export const categoriesAPI = {
  list: () => api.get<{ success: boolean; data: ICategory[] }>('/categories')
};
