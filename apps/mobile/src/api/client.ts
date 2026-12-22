import axios, { AxiosInstance, AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const API_BASE_URL = __DEV__
  ? 'http://localhost:8080/v1'
  : 'https://api.stacktrace.app/v1';

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - add auth header and request ID
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        // Generate request ID for tracing
        config.headers['X-Request-ID'] = crypto.randomUUID();

        // Add idempotency key for mutating requests
        if (['post', 'put', 'patch', 'delete'].includes(config.method || '')) {
          config.headers['Idempotency-Key'] = crypto.randomUUID();
        }

        // Access token is added by auth store hydration
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle 401 with token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newAccessToken = await this.refreshAccessToken();
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return this.client(originalRequest);
          } catch {
            // Refresh failed - redirect to login
            this.clearTokens();
            // Navigation handled by auth store
            return Promise.reject(error);
          }
        }

        // Normalize error format
        if (error.response?.data?.error) {
          error.message = error.response.data.error.message;
          error.name = error.response.data.error.code;
        }

        return Promise.reject(error);
      }
    );
  }

  private async refreshAccessToken(): Promise<string> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      const refreshToken = await SecureStore.getItemAsync('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token');
      }

      const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
        refresh_token: refreshToken,
      });

      const { access_token, refresh_token: newRefreshToken } = response.data;
      await SecureStore.setItemAsync('access_token', access_token);
      await SecureStore.setItemAsync('refresh_token', newRefreshToken);

      this.client.defaults.headers.common.Authorization = `Bearer ${access_token}`;
      return access_token;
    })();

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async clearTokens() {
    await SecureStore.deleteItemAsync('access_token');
    await SecureStore.deleteItemAsync('refresh_token');
    delete this.client.defaults.headers.common.Authorization;
  }

  async setTokens(accessToken: string, refreshToken: string) {
    await SecureStore.setItemAsync('access_token', accessToken);
    await SecureStore.setItemAsync('refresh_token', refreshToken);
    this.client.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  }

  async hydrate() {
    const accessToken = await SecureStore.getItemAsync('access_token');
    if (accessToken) {
      this.client.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
    }
  }

  // HTTP methods
  get<T = any>(url: string, config?: AxiosRequestConfig) {
    return this.client.get<T>(url, config);
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.client.post<T>(url, data, config);
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.client.put<T>(url, data, config);
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.client.patch<T>(url, data, config);
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig) {
    return this.client.delete<T>(url, config);
  }

  // Raw client access for advanced use cases
  getClient() {
    return this.client;
  }
}

export const apiClient = new ApiClient();