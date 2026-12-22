import { View, Text, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';
import { Card } from '@stack-trace/design-system';
import { useTheme } from '@/hooks/useTheme';
import type { Wallet } from '@stack-trace/contracts';

interface WalletBalanceProps {
  wallet: Wallet | undefined;
  isLoading?: boolean;
}

export function WalletBalance({ wallet, isLoading }: WalletBalanceProps) {
  const { colors, spacing, typography } = useTheme();

  if (isLoading) {
    return (
      <Card variant="elevated" padding="lg" style={styles.container}>
        <View style={styles.skeleton}>
          <View style={styles.skeletonIcon} />
          <View style={styles.skeletonLabel} />
          <View style={styles.skeletonAmount} />
          <View style={styles.skeletonSubtitle} />
        </View>
      </Card>
    );
  }

  return (
    <Card variant="elevated" padding="lg" style={styles.container}>
      <View style={styles.iconWrapper}>
        <Star size={28} color={colors.accent.primary} strokeWidth={2} />
      </View>
      <Text style={[styles.label, { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: colors.text.secondary }]}>
        Super Like Balance
      </Text>
      <Text style={[styles.amount, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.accent.primary }]}>
        ✨ {wallet?.cached_balance ?? 0}
      </Text>
      <Text style={[styles.subtitle, { fontSize: typography['caption'].size, lineHeight: typography['caption'].lineHeight, color: colors.text.tertiary }]}>
        Credits available
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A1A1A',
    borderColor: 'rgba(187, 134, 252, 0.3)',
    borderWidth: 1,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  amount: {},
  subtitle: {},
  skeleton: {
    gap: 8,
    width: '100%',
    alignItems: 'center',
  },
  skeletonIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  skeletonLabel: {
    width: 120,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  skeletonAmount: {
    width: 80,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  skeletonSubtitle: {
    width: 100,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginTop: 4,
  },
});