import { Platform, StyleSheet } from 'react-native';
import { Button, Modal } from '@stack-trace/design-system';
import { useTheme } from '@/hooks/useTheme';
import type { SuperLikePack } from '@stack-trace/contracts';
import { paymentService, PaymentInitResult } from '@/services/payments';
import { useState, useCallback } from 'react';

interface PurchaseButtonProps {
  pack: SuperLikePack | null;
  visible: boolean;
  onClose: () => void;
  onInitiatePurchase: (pack: SuperLikePack) => Promise<PaymentInitResult>;
  onPurchaseComplete?: (success: boolean) => void;
  isProcessing?: boolean;
}

export function PurchaseButton({
  pack,
  visible,
  onClose,
  onInitiatePurchase,
  onPurchaseComplete,
  isProcessing,
}: PurchaseButtonProps) {
  const { colors, spacing, typography } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const formattedPrice = pack ? formatPrice(pack.price_minor, pack.currency) : '';

  const handleConfirm = useCallback(async () => {
    if (!pack || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const initResult = await onInitiatePurchase(pack);
      const paymentResult = await paymentService.processPayment(initResult);

      if (!paymentResult.success) {
        throw new Error(paymentResult.error || 'Payment failed');
      }

      onPurchaseComplete?.(true);
      onClose();
    } catch (err: any) {
      const message = err.message || 'Failed to process payment. Please try again.';
      setError(message);
      setShowErrorModal(true);
      onPurchaseComplete?.(false);
    } finally {
      setIsLoading(false);
    }
  }, [pack, isLoading, onInitiatePurchase, onClose, onPurchaseComplete]);

  if (!visible || !pack) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      size="md"
      title={`Buy ${pack.credits} Super Likes`}
      subtitle={`${formattedPrice} • Secure payment via ${paymentService.getPaymentProviderName()}`}
      scrollable
    >
      <View style={styles.content}>
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Super Likes</Text>
            <Text style={styles.detailValue}>✨ {pack.credits}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Price</Text>
            <Text style={styles.detailValue}>{formattedPrice}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method</Text>
            <Text style={styles.detailValue}>{paymentService.getPaymentProviderName()}</Text>
          </View>
        </View>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            Super Likes don&apos;t guarantee a match, reply, or date. They don&apos;t bypass preferences or blocks.
            All purchases are processed securely through {paymentService.getPaymentProviderName()}.
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            variant="ghost"
            size="md"
            fullWidth
            onPress={onClose}
            disabled={isLoading}
            testID="purchase-cancel"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            fullWidth
            onPress={handleConfirm}
            loading={isLoading}
            disabled={isLoading}
            testID="purchase-confirm"
          >
            {isLoading ? 'Processing…' : `Pay ${formattedPrice}`}
          </Button>
        </View>
      </View>
    </Modal>
  );
}

function formatPrice(minor: number, currency: string): string {
  const major = minor / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(major);
}

const styles = StyleSheet.create({
  content: {
    gap: 20,
  },
  details: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  detailLabel: {
    fontSize: 14,
    color: '#B0B0B0',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  disclaimer: {
    padding: 12,
    backgroundColor: 'rgba(187, 134, 252, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(187, 134, 252, 0.2)',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#B0B0B0',
    lineHeight: 18,
    textAlign: 'center',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
});