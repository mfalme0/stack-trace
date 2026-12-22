import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from '@/api/client';
import { router } from 'expo-router';

interface User {
  id: string;
  email: string;
  phone?: string;
  displayName: string;
  dateOfBirth: string;
  isVerified: boolean;
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'manual_review' | 'rejected' | 'suspended' | 'revoked';
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  clearError: () => void;
}

interface RegisterData {
  email: string;
  password: string;
  displayName: string;
  dateOfBirth: string;
}

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'stack_trace_access_token',
  REFRESH_TOKEN: 'stack_trace_refresh_token',
  USER: 'stack_trace_user',
} as const;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let refreshPromise: Promise<void> | null = null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    refreshToken: null,
    isInitialized: false,
    isLoading: false,
    error: null,
  });

  const initialize = useCallback(async () => {
    try {
      const [accessToken, refreshToken, userStr] = await Promise.all([
        SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN),
        SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN),
        SecureStore.getItemAsync(STORAGE_KEYS.USER),
      ]);

      if (accessToken && refreshToken && userStr) {
        const user = JSON.parse(userStr) as User;
        setState({
          user,
          accessToken,
          refreshToken,
          isInitialized: true,
          isLoading: false,
          error: null,
        });
        api.setAuthTokens(accessToken, refreshToken);
      } else {
        setState((prev) => ({ ...prev, isInitialized: true }));
      }
    } catch (error) {
      console.error('Auth initialization failed:', error);
      setState((prev) => ({ ...prev, isInitialized: true }));
    }
  }, []);

  const saveTokens = async (accessToken: string, refreshToken: string) => {
    await Promise.all([
      SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
      SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
    ]);
    api.setAuthTokens(accessToken, refreshToken);
  };

  const clearTokens = async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN),
      SecureStore.deleteItemAsync(STORAGE_KEYS.USER),
    ]);
    api.clearAuthTokens();
  };

  const login = async (email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await api.post<{ user: User; accessToken: string; refreshToken: string }>('/auth/login', {
        email,
        password,
      });
      const { user, accessToken, refreshToken } = response.data;
      await saveTokens(accessToken, refreshToken);
      await SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(user));
      setState({
        user,
        accessToken,
        refreshToken,
        isInitialized: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Login failed. Please try again.';
      setState((prev) => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await api.post<{ user: User; accessToken: string; refreshToken: string }>('/auth/register', data);
      const { user, accessToken, refreshToken } = response.data;
      await saveTokens(accessToken, refreshToken);
      await SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(user));
      setState({
        user,
        accessToken,
        refreshToken,
        isInitialized: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Registration failed. Please try again.';
      setState((prev) => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  };

  const refreshAccessToken = async () => {
    if (refreshPromise) {
      return refreshPromise;
    }

    const { refreshToken } = state;
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    refreshPromise = (async () => {
      try {
        const response = await api.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
          refreshToken,
        });
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        await saveTokens(accessToken, newRefreshToken);
        setState((prev) => ({ ...prev, accessToken, refreshToken: newRefreshToken }));
      } catch (error) {
        await logout();
        throw error;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  };

  const logout = async () => {
    const { accessToken, refreshToken } = state;
    if (accessToken && refreshToken) {
      try {
        await api.post('/auth/logout', { refreshToken });
      } catch (error) {
        console.error('Logout API call failed:', error);
      }
    }
    await clearTokens();
    setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isInitialized: true,
      isLoading: false,
      error: null,
    });
    router.replace('/(auth)/welcome' as any);
  };

  const updateUser = (data: Partial<User>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const updatedUser = { ...prev.user, ...data };
      SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      return { ...prev, user: updatedUser };
    });
  };

  const clearError = () => {
    setState((prev) => ({ ...prev, error: null }));
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        initialize,
        login,
        register,
        logout,
        refreshAccessToken,
        updateUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}