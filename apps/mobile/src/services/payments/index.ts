import { Platform, Linking } from 'react-native';
import { apiClient } from '@/api/client';
import type { SuperLikePack } from '@stack-trace/contracts';

export interface PaymentInitResult {
  client_token?: string;
  redirect_url?: string;
  provider_reference: string;
  requires_redirect: boolean;
}

export interface PaymentResult {
  success: boolean;
  transaction_id?: string;
  error?: string;
}

class PaymentService {
  async initiatePurchase(pack: SuperLikePack): Promise<PaymentInitResult> {
    const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
    const idempotencyKey = `purchase-${pack.sku}-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const response = await apiClient.post('/purchases', {
      product_sku: pack.sku,
      platform,
      idempotency_key: idempotencyKey,
    });

    return response.data as PaymentInitResult;
  }

  async processPayment(initResult: PaymentInitResult): Promise<PaymentResult> {
    switch (Platform.OS) {
      case 'ios':
        return this.processIOSPayment(initResult);
      case 'android':
        return this.processAndroidPayment(initResult);
      default:
        return this.processWebPayment(initResult);
    }
  }

  private async processIOSPayment(initResult: PaymentInitResult): Promise<PaymentResult> {
    if (initResult.client_token) {
      try {
        const { requestPayment } = await import('@stripe/stripe-react-native');
        const { error } = await requestPayment({ clientSecret: initResult.client_token });
        if (error) {
          return { success: false, error: error.message || 'iOS payment failed' };
        }
        return { success: true };
      } catch (importError) {
        if (initResult.redirect_url) {
          return this.openRedirectUrl(initResult.redirect_url);
        }
        return { success: false, error: 'Stripe SDK not available and no redirect URL' };
      }
    } else if (initResult.redirect_url) {
      return this.openRedirectUrl(initResult.redirect_url);
    }
    return { success: false, error: 'No payment method available for iOS' };
  }

  private async processAndroidPayment(initResult: PaymentInitResult): Promise<PaymentResult> {
    if (initResult.client_token) {
      try {
        const { requestPayment } = await import('@stripe/stripe-react-native');
        const { error } = await requestPayment({ clientSecret: initResult.client_token });
        if (error) {
          return { success: false, error: error.message || 'Android payment failed' };
        }
        return { success: true };
      } catch (importError) {
        if (initResult.redirect_url) {
          return this.openRedirectUrl(initResult.redirect_url);
        }
        return { success: false, error: 'Stripe SDK not available and no redirect URL' };
      }
    } else if (initResult.redirect_url) {
      return this.openRedirectUrl(initResult.redirect_url);
    } else if (initResult.provider_reference && initResult.provider_reference.startsWith('mpesa:')) {
      return this.handleMPesaPayment(initResult.provider_reference);
    }
    return { success: false, error: 'No payment method available for Android' };
  }

  private async processWebPayment(initResult: PaymentInitResult): Promise<PaymentResult> {
    if (initResult.redirect_url) {
      return this.openRedirectUrl(initResult.redirect_url);
    } else if (initResult.provider_reference && initResult.provider_reference.startsWith('mpesa:')) {
      return this.handleMPesaPayment(initResult.provider_reference);
    }
    return { success: false, error: 'No payment redirect URL for web' };
  }

  private async openRedirectUrl(url: string): Promise<PaymentResult> {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return { success: true };
    }
    return { success: false, error: 'Cannot open payment link' };
  }

  private async handleMPesaPayment(mpesaUrl: string): Promise<PaymentResult> {
    const url = mpesaUrl.replace('mpesa:', 'https://');
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return { success: true };
    }
    return { success: false, error: 'Cannot open M-Pesa payment link' };
  }

  getPaymentProviderName(): string {
    switch (Platform.OS) {
      case 'ios':
        return 'Apple App Store';
      case 'android':
        return 'Google Play Store';
      default:
        return 'Stripe / M-Pesa';
    }
  }
}

export const paymentService = new PaymentService();