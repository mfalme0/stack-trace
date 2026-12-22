import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CreditCard, Star, RotateCcw, Shield } from 'lucide-react-native';
import { Button } from '@stack-trace/design-system';
import { apiClient } from '@/api/client';
import { useTheme } from '@/hooks/useTheme';
import { WalletTransactions, Purchase, WalletTransaction } from '@stack-trace/contracts';
import { useState, useCallback, useMemo } from 'react';

export default function PurchaseHistoryScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors, spacing, typography } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const { data: transactionsData, isLoading: txLoading, refetch: refetchTransactions } = useQuery({
    queryKey: ['wallet-transactions'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet/transactions?limit=100');
      return response.data as WalletTransactions;
    },
  });

  const { data: purchasesData, isLoading: purchasesLoading, refetch: refetchPurchases } = useQuery({
    queryKey: ['purchases'],
    queryFn: async () => {
      const response = await apiClient.get('/purchases?limit=100');
      return response.data as { purchases: Purchase[] };
    },
  });

  const combinedTransactions = useMemo(() => {
    const walletTxns: CombinedTransaction[] = (transactionsData?.transactions || []).map((tx) => ({
      id: tx.id,
      type: mapWalletTransactionType(tx.transaction_type),
      amount: tx.amount,
      currency: 'USD',
      description: getWalletTransactionDescription(tx),
      status: 'completed',
      createdAt: tx.created_at,
      source: 'wallet' as const,
    }));

    const purchaseTxns: CombinedTransaction[] = (purchasesData?.purchases || []).map((p) => ({
      id: p.id,
      type: 'purchase',
      amount: estimateCreditsFromSku(p.product_sku),
      currency: p.currency,
      description: `${p.product_sku.replace(/_/g, ' ')}`,
      status: mapPurchaseStatus(p.status),
      createdAt: p.created_at,
      source: 'purchase' as const,
    }));

    return [...walletTxns, ...purchaseTxns].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [transactionsData?.transactions, purchasesData?.purchases]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchTransactions(), refetchPurchases()]);
    setRefreshing(false);
  }, [refetchTransactions, refetchPurchases]);

  const renderItem = useCallback(({ item }: { item: CombinedTransaction }) => (
    <TransactionItem transaction={item} />
  ), []);

  const keyExtractor = useCallback((item: CombinedTransaction) => item.id, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        />
        <Text style={styles.title}>Transaction History</Text>
        <View style={styles.headerSpacer} />
      </View>

      {combinedTransactions.length === 0 && !txLoading && !purchasesLoading ? (
        <View style={styles.emptyContainer}>
          <Star size={48} color={colors.text.tertiary} strokeWidth={1.5} />
          <Text style={[styles.emptyText, { fontSize: typography['heading-sm'].size, lineHeight: typography['heading-sm'].lineHeight, color: colors.text.secondary }]}>
            No transactions yet
          </Text>
          <Text style={[styles.emptySubtext, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, color: colors.text.tertiary }]}>
            Your Super Like purchases and usage will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={combinedTransactions}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.accent.primary]}
              progressBackgroundColor={colors.surface.primary}
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListFooterComponent={
            txLoading || purchasesLoading ? (
              <View style={styles.loadingFooter}>
                <Text style={styles.loadingText}>Loading more…</Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

interface CombinedTransaction {
  id: string;
  type: 'purchase' | 'super_like_sent' | 'refund' | 'bonus' | 'adjustment' | 'expiry';
  amount: number;
  currency: string;
  description: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  createdAt: string;
  source: 'wallet' | 'purchase';
}

function mapWalletTransactionType(type: WalletTransaction['transaction_type']): CombinedTransaction['type'] {
  switch (type) {
    case 'purchase_credit':
      return 'purchase';
    case 'superlike_debit':
      return 'super_like_sent';
    case 'refund':
      return 'refund';
    case 'adjustment':
      return 'bonus';
    case 'expiry':
      return 'adjustment';
    default:
      return 'adjustment';
  }
}

function getWalletTransactionDescription(tx: WalletTransaction): string {
  switch (tx.transaction_type) {
    case 'purchase_credit':
      return `Purchase: ${tx.reference_type || 'Super Likes'}`;
    case 'superlike_debit':
      return 'Super Like sent';
    case 'refund':
      return 'Refund processed';
    case 'adjustment':
      return 'Balance adjustment';
    case 'expiry':
      return 'Credits expired';
    default:
      return tx.transaction_type;
  }
}

function mapPurchaseStatus(status: Purchase['status']): CombinedTransaction['status'] {
  switch (status) {
    case 'confirmed':
      return 'completed';
    case 'pending':
      return 'pending';
    case 'failed':
      return 'failed';
    case 'refunded':
      return 'refunded';
    default:
      return 'completed';
  }
}

function estimateCreditsFromSku(sku: string): number {
  if (sku.includes('5')) return 5;
  if (sku.includes('15')) return 15;
  if (sku.includes('30')) return 30;
  if (sku.includes('50')) return 50;
  if (sku.includes('100')) return 100;
  return 0;
}

interface TransactionItemProps {
  transaction: CombinedTransaction;
}

function TransactionItem({ transaction }: TransactionItemProps) {
  const { colors, spacing, typography } = useTheme();

  const getTypeIcon = () => {
    switch (transaction.type) {
      case 'purchase':
        return <CreditCard size={18} color={colors.accent.primary} strokeWidth={2} />;
      case 'super_like_sent':
        return <Star size={18} color={colors.text.secondary} strokeWidth={2} />;
      case 'refund':
        return <RotateCcw size={18} color={colors.semantic.warning.primary} strokeWidth={2} />;
      case 'bonus':
        return <Shield size={18} color={colors.semantic.success.primary} strokeWidth={2} />;
      default:
        return <CreditCard size={18} color={colors.accent.primary} strokeWidth={2} />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isCredit = transaction.amount > 0;
  const amountColor = isCredit ? colors.semantic.success.primary : colors.semantic.danger.primary;

  return (
    <View style={styles.txItem}>
      <View style={styles.txIcon}>{getTypeIcon()}</View>
      <View style={styles.txInfo}>
        <Text style={[styles.txDesc, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, fontWeight: typography['body-md'].weight, color: colors.text.primary }]}>
          {transaction.description}
        </Text>
        <Text style={[styles.txDate, { fontSize: typography['caption'].size, lineHeight: typography['caption'].lineHeight, color: colors.text.tertiary }]}>
          {formatDate(transaction.createdAt)} • {transaction.status}
        </Text>
      </View>
      <View style={styles.txAmount}>
        <Text style={[styles.txAmountText, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, fontWeight: typography['body-md'].weight, color: amountColor }]}>
          {isCredit ? '+' : ''}{Math.abs(transaction.amount)} {transaction.currency}
        </Text>
        <Text style={[styles.txStatus, { fontSize: typography['caption'].size, lineHeight: typography['caption'].lineHeight, color: colors.text.quaternary }]}>
          {transaction.status}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: colors.border.primary,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    flex: 1,
    textAlign: 'center',
    marginLeft: -24,
  },
  headerSpacer: {
    width: 44,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 8,
  },
  loadingFooter: {
    padding: 16,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#808080',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  emptyText: {},
  emptySubtext: {
    textAlign: 'center',
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: colors.surface.primary,
    borderWidth: 1,
    borderColor: colors.border.primary,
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
  txDesc: {},
  txDate: {
    marginTop: 2,
  },
  txAmount: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  txAmountText: {},
  txStatus: {
    marginTop: 2,
  },
});