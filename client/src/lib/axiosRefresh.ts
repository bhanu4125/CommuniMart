import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

export type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const AUTH_BYPASS_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

export const shouldAttemptTokenRefresh = (
  status: number | undefined,
  config?: RetryableRequestConfig
): boolean => {
  if (status !== 401 || !config || config._retry) {
    return false;
  }
  const url = config.url || '';
  return !AUTH_BYPASS_PATHS.some((path) => url.includes(path));
};

export const attachJwtRefreshInterceptor = (
  client: AxiosInstance,
  refreshTokenFn: () => Promise<string>,
  onRefreshFailure?: () => void
) => {
  let activeRefresh: Promise<string> | null = null;

  return client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config = error?.config as RetryableRequestConfig | undefined;
      if (!shouldAttemptTokenRefresh(error?.response?.status, config) || !config) {
        return Promise.reject(error);
      }

      config._retry = true;
      try {
        if (!activeRefresh) {
          activeRefresh = refreshTokenFn().finally(() => {
            activeRefresh = null;
          });
        }
        const nextToken = await activeRefresh;
        if (config.headers) {
          config.headers.Authorization = `Bearer ${nextToken}`;
        }
        return client.request(config);
      } catch (refreshError) {
        onRefreshFailure?.();
        return Promise.reject(refreshError);
      }
    }
  );
};
