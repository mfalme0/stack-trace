import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { api } from '@/api/client';
import { router } from 'expo-router';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface VerificationState {
  status: 'unverified' | 'pending' | 'verified' | 'manual_review' | 'rejected' | 'suspended' | 'revoked';
  sessionId: string | null;
  providerUrl: string | null;
  error: string | null;
  isLoading: boolean;
}

interface VerificationContextType extends VerificationState {
  startVerification: () => Promise<void>;
  checkStatus: () => Promise<void>;
  retryVerification: () => Promise<void>;
  openProviderUrl: () => void;
  clearError: () => void;
}

const VerificationContext = createContext<VerificationContextType | undefined>(undefined);

export function VerificationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<VerificationState>({
    status: 'unverified',
    sessionId: null,
    providerUrl: null,
    error: null,
    isLoading: false,
  });

  const { user, updateUser } = useAuth();

  const startVerification = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await api.post<{ sessionId: string; providerUrl: string }>('/verification/sessions', {});
      const { sessionId, providerUrl } = response.data;
      setState((prev) => ({
        ...prev,
        sessionId,
        providerUrl,
        status: 'pending',
        isLoading: false,
      }));
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Failed to start verification';
      setState((prev) => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  const checkStatus = useCallback(async () => {
    if (!user) return;
    try {
      const response = await api.get<{ status: VerificationState['status']; sessionId?: string }>('/verification/status');
      const { status, sessionId } = response.data;
      setState((prev) => ({ ...prev, status, sessionId: sessionId || prev.sessionId }));
      if (status === 'verified' && !user.isVerified) {
        updateUser({ isVerified: true, verificationStatus: 'verified', onboardingCompleted: false });
      }
    } catch (error) {
      console.error('Failed to check verification status:', error);
    }
  }, [user, updateUser]);

  const retryVerification = useCallback(async () => {
    const { sessionId } = state;
    if (!sessionId) return;
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await api.post<{ providerUrl: string }>(`/verification/sessions/${sessionId}/retry`, {});
      setState((prev) => ({
        ...prev,
        providerUrl: response.data.providerUrl,
        status: 'pending',
        isLoading: false,
      }));
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Failed to retry verification';
      setState((prev) => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, [state.sessionId]);

  const openProviderUrl = useCallback(() => {
    const { providerUrl } = state;
    if (providerUrl) {
      router.push(`/verification/provider-handoff?url=${encodeURIComponent(providerUrl)}` as any);
    }
  }, [state.providerUrl]);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return (
    <VerificationContext.Provider
      value={{
        ...state,
        startVerification,
        checkStatus,
        retryVerification,
        openProviderUrl,
        clearError,
      }}
    >
      {children}
    </VerificationContext.Provider>
  );
}

export function useVerificationStatus() {
  const context = useContext(VerificationContext);
  if (!context) {
    throw new Error('useVerificationStatus must be used within a VerificationProvider');
  }
  return context;
}