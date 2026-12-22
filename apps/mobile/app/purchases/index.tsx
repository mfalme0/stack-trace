import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, Card } from '@stack-trace/design-system';
import { ArrowLeft, CreditCard, Star, History, RefreshCw, Shield, HelpCircle } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@stack-trace/api-client';
import { createIdempotencyKey } from '@stack-trace/api-client';
import { useState } from 'react';

interface Wallet {
  superLikeCredits: number;
  currency: string;
}

interface Pack {
  id: string;
  name: string;
  count: number;
  price: number;
  currency: string;
  formattedPrice: string;
  popular?: boolean;
}

interface Transaction {
  id: string;
  type: 'purchase' | 'super_like_sent' | 'refund' | 'bonus';
  amount: number;
  currency: string;
  description: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  createdAt: string;
}

export default function PurchasesScreen() {
  const { colors, spacing, typography } = useTheme();
  const queryClient = useQueryClient();
  const [selectedPack, setSelectedPack] = useState<Pack | null>(null);

  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const response = await api.get<Wallet>('/wallet');
      return response.data;
    },
  });

  const { data: packs, isLoading: packsLoading } = useQuery({
    queryKey: ['superlike-packs'],
    queryFn: async () => {
      const response = await api.get<{ data: Pack[] }>('/superlikes/packs');
      return response.data.data;
    },
  });

  const { data: transactions, isLoading: txLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const response = await api.get<{ data: Transaction[] }>('/wallet/transactions');
      return response.data.data;
    },
  });

  const purchaseMutation = useMutation({
    mutationFn: async (packId: string) => {
      const idempotencyKey = createIdempotencyKey();
      await api.post('/purchases', { packId }, { idempotencyKey });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['superlike-packs'] });
      setSelectedPack(null);
      Alert.alert('Purchase Successful', 'Super Likes added to your account!');
    },
    onError: (err: any) => {
      Alert.alert('Purchase Failed', err.response?.data?.error?.message || 'Please try again.');
    },
  });

  const handlePurchase = (pack: Pack) => {
    setSelectedPack(pack);
    Alert.alert(
      `Buy ${pack.name}`,
      `${pack.count} Super Likes for ${pack.formattedPrice}. This will be charged to your payment method.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => purchaseMutation.mutate(pack.id) },
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} onPress={() => router.back()} accessibilityLabel="Back" />
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceIcon}>
          <Star size={28} color={colors.accent.primary} strokeWidth={2} />
        </View>
        <Text style={styles.balanceLabel}>Super Like Balance</Text>
        <Text style={[styles.balanceAmount, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
          {wallet?.superLikeCredits ?? 0}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Super Like Packs</Text>
        {packsLoading ? (
          <View style={styles.loading}><Text style={styles.loadingText}>Loading packs…</Text></View>
        ) : (
          <View style={styles.packsGrid}>
            {packs?.map((pack) => (
              <PackCard key={pack.id} pack={pack} onPress={() => handlePurchase(pack)} popular={pack.popular} />
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <Button variant="ghost" size="sm" leftIcon={<History size={16} color={colors.text.secondary} strokeWidth={2} />} onPress={() => router.push('/purchases/history' as any)}>
            View All
          </Button>
        </View>
        {txLoading ? (
          <View style={styles.loading}><Text style={styles.loadingText}>Loading history…</Text></View>
        ) : transactions?.length === 0 ? (
          <View style={styles.empty}>
            <History size={32} color={colors.text.tertiary} strokeWidth={1.5} />
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        ) : (
          <View style={styles.transactions}>
            {transactions?.slice(0, 5).map((tx) => (
              <TransactionItem key={tx.id} transaction={tx} />
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.menu}>
          <Button
            variant="outline"
            size="sm"
            fullWidth
            leftIcon={<HelpCircle size={18} color={colors.accent.primary} strokeWidth={2} />}
            onPress={() => router.push('/settings/help' as any)}
          >
            Help & Refunds
          </Button>
          <Button
            variant="outline"
            size="sm"
            fullWidth
            leftIcon={<Shield size={18} color={colors.accent.primary} strokeWidth={2} />}
            onPress={() => router.push('/settings/privacy' as any)}
          >
            Purchase Security
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}

interface PackCardProps {
  pack: Pack;
  onPress: () => void;
  popular?: boolean;
}

function PackCard({ pack, onPress, popular }: PackCardProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <Button
      variant={popular ? 'primary' : 'outline'}
      size="lg"
      fullWidth
      style={styles.packCard}
      onPress={onPress}
    >
      {popular && <View style={styles.popularBadge}><Text style={styles.popularText}>Most Popular</Text></View>}
      <View style={styles.packContent}>
        <View style={styles.packIcon}>
          <Star size={28} color={popular ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
        </View>
        <View style={styles.packInfo}>
          <Text style={[styles.packName, { color: popular ? colors.background.primary : colors.text.primary }]}>
            {pack.name}
          </Text>
          <Text style={[styles.packCount, { color: popular ? 'rgba(255,255,255,0.8)' : colors.text.secondary }]}>
            {pack.count} Super Likes
          </Text>
        </View>
        <Text style={[styles.packPrice, { fontSize: typography['heading-lg'].size, lineHeight: typography['heading-lg'].lineHeight, fontWeight: typography['heading-lg'].weight, color: popular ? colors.background.primary : colors.text.primary }]}>
          {pack.formattedPrice}
        </Text>
      </View>
    </Button>
  );
}

interface TransactionItemProps {
  transaction: Transaction;
}

function TransactionItem({ transaction }: TransactionItemProps) {
  const { colors, spacing, typography } = useTheme();

  const getTypeIcon = () => {
    switch (transaction.type) {
      case 'purchase': return <CreditCard size={18} color={colors.accent.primary} strokeWidth={2} />;
      case 'super_like_sent': return <Star size={18} color={colors.text.secondary} strokeWidth={2} />;
      case 'refund': return <History size={18} color={colors.semantic.warning.primary} strokeWidth={2} />;
      case 'bonus': return <Shield size={18} color={colors.semantic.success.primary} strokeWidth={2} />;
      default: return <CreditCard size={18} color={colors.accent.primary} strokeWidth={2} />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <View style={styles.txItem}>
      <View style={styles.txIcon}>{getTypeIcon()}</View>
      <View style={styles.txInfo}>
        <Text style={styles.txDesc}>{transaction.description}</Text>
        <Text style={styles.txDate}>{formatDate(transaction.createdAt)}</Text>
      </View>
      <View style={styles.txAmount}>
        <Text style={[
          styles.txAmountText,
          { color: transaction.amount > 0 ? colors.semantic.success.primary : colors.semantic.danger.primary },
        ]}>
          {transaction.amount > 0 ? '+' : ''}{transaction.amount} {transaction.currency}
        </Text>
        <Text style={styles.txStatus}>{transaction.status}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 24,
  },
  header: {
    marginTop: 10,
  },
  balanceCard: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: 'rgba(187, 134, 252, 0.3)',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  balanceIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#808080',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  balanceAmount: {},
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  packsGrid: {
    gap: 12,
  },
  packCard: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    left: 16,
    backgroundColor: colors.accent.primary,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  popularText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  packContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  packIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  packInfo: {
    flex: 1,
  },
  packName: {
    fontSize: 16,
    fontWeight: '600',
  },
  packCount: {
    fontSize: 13,
    marginTop: 2,
  },
  packPrice: {},
  loading: {
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    fontSize: 14,
    color: '#808080',
  },
  empty: {
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#808080',
  },
  transactions: {
    gap: 8,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 12,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: {
    flex: 1,
  },
  txDesc: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  txDate: {
    fontSize: 12,
    color: '#808080',
    marginTop: 2,
  },
  txAmount: {
    alignItems: 'flex-end',
  },
  txAmountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  txStatus: {
    fontSize: 11,
    color: '#808080',
    marginTop: 2,
  },
  menu: {
    gap: 8,
  },
});