import axios, { AxiosInstance, AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

export interface ApiError {
  code: string;
  message: string;
  request_id: string;
  details?: Record<string, any>;
}

export interface ApiResponse<T> {
  data: T;
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/v1';

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;
  private getAccessToken: () => Promise<string | null>;
  private setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  private clearTokens: () => Promise<void>;

  constructor(options: {
    baseURL?: string;
    getAccessToken: () => Promise<string | null>;
    setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
    clearTokens: () => Promise<void>;
  }) {
    this.client = axios.create({
      baseURL: options.baseURL || API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.getAccessToken = options.getAccessToken;
    this.setTokens = options.setTokens;
    this.clearTokens = options.clearTokens;

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        config.headers['X-Request-ID'] = crypto.randomUUID();

        if (['post', 'put', 'patch', 'delete'].includes(config.method || '')) {
          config.headers['Idempotency-Key'] = crypto.randomUUID();
        }

        const accessToken = await this.getAccessToken();
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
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
            await this.clearTokens();
            return Promise.reject(error);
          }
        }

        // Normalize error
        if (error.response?.data?.error) {
          const apiError: ApiError = error.response.data.error;
          error.message = apiError.message;
          error.name = apiError.code;
          (error as any).apiError = apiError;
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
      // This would need to be implemented with platform-specific secure storage
      throw new Error('Token refresh not implemented in base client');
    })();

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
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

  getClient(): AxiosInstance {
    return this.client;
  }
}

export function createApiClient(options: ConstructorParameters<typeof ApiClient>[0]) {
  return new ApiClient(options);
}