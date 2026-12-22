import { create } from 'zustand';
import { apiClient } from '@/api/client';

interface VerificationState {
  isVerified: boolean;
  status: 'unverified' | 'pending' | 'manual_review' | 'verified' | 'rejected' | 'suspended' | 'revoked';
  isLoading: boolean;
  error: string | null;
  sessionId: string | null;
  fetchStatus: () => Promise<void>;
  startVerification: () => Promise<{ session_id: string; provider_url: string }>;
  retryVerification: (sessionId: string) => Promise<void>;
  submitAppeal: (reason: string) => Promise<void>;
  clearVerification: () => void;
}

export const useVerification = create<VerificationState>((set, get) => ({
  isVerified: false,
  status: 'unverified',
  isLoading: false,
  error: null,
  sessionId: null,

  fetchStatus: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get('/verification/status');
      const { status, session_id } = response.data;
      set({
        status,
        isVerified: status === 'verified',
        sessionId: session_id,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || 'Failed to fetch verification status',
        isLoading: false,
      });
    }
  },

  startVerification: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post('/verification/sessions', {});
      const { session_id, provider_url } = response.data;
      set({
        status: 'pending',
        sessionId: session_id,
        isLoading: false,
      });
      return { session_id, provider_url };
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || 'Failed to start verification',
        isLoading: false,
      });
      throw error;
    }
  },

  retryVerification: async (sessionId: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post(`/verification/sessions/${sessionId}/retry`, {});
      set({ status: 'pending', isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || 'Failed to retry verification',
        isLoading: false,
      });
      throw error;
    }
  },

  submitAppeal: async (reason: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post('/verification/appeals', { reason });
      set({ status: 'manual_review', isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || 'Failed to submit appeal',
        isLoading: false,
      });
      throw error;
    }
  },

  clearVerification: () => {
    set({
      isVerified: false,
      status: 'unverified',
      sessionId: null,
    });
  },
}));