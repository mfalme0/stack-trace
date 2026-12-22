import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { CreditCard, Star, RotateCcw, Shield, ChevronRight } from 'lucide-react-native';
import { Button } from '@stack-trace/design-system';
import { useTheme } from '@/hooks/useTheme';
import type { WalletTransaction, Purchase } from '@stack-trace/contracts';
import { useState, useCallback } from 'react';

interface TransactionHistoryProps {
  walletTransactions: WalletTransaction[];
  purchases: Purchase[];
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onRefresh?: () => void;
  onViewAll?: () => void;
}

export function TransactionHistory({
  walletTransactions,
  purchases,
  isLoading,
  hasMore,
  onLoadMore,
  onRefresh,
  onViewAll,
}: TransactionHistoryProps) {
  const { colors, spacing, typography } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const combinedTransactions = useCombinedTransactions(walletTransactions, purchases);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh?.();
    setRefreshing(false);
  }, [onRefresh]);

  const renderItem = useCallback(({ item }: { item: CombinedTransaction }) => (
    <TransactionItem transaction={item} />
  ), []);

  const keyExtractor = useCallback((item: CombinedTransaction) => item.id, []);

  if (isLoading && combinedTransactions.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={[styles.loadingText, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, color: colors.text.tertiary }]}>
          Loading history…
        </Text>
      </View>
    );
  }

  if (combinedTransactions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Star size={32} color={colors.text.tertiary} strokeWidth={1.5} />
        <Text style={[styles.emptyText, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, color: colors.text.tertiary }]}>
          No transactions yet
        </Text>
        <Text style={[styles.emptySubtext, { fontSize: typography['caption'].size, lineHeight: typography['caption'].lineHeight, color: colors.text.quaternary }]}>
          Your Super Like purchases and usage will appear here
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.sectionTitle, { fontSize: typography['heading-md'].size, lineHeight: typography['heading-md'].lineHeight, fontWeight: typography['heading-md'].weight, color: colors.text.primary }]}>
          Transaction History
        </Text>
        {onViewAll && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ChevronRight size={16} color={colors.text.secondary} strokeWidth={2} />}
            onPress={onViewAll}
          >
            View All
          </Button>
        )}
      </View>

      <FlatList
        data={combinedTransactions}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={null}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.accent.primary]}
            progressBackgroundColor={colors.surface.primary}
          />
        }
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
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

function useCombinedTransactions(
  walletTransactions: WalletTransaction[],
  purchases: Purchase[]
): CombinedTransaction[] {
  const walletTxns: CombinedTransaction[] = walletTransactions.map((tx) => ({
    id: tx.id,
    type: mapWalletTransactionType(tx.transaction_type),
    amount: tx.amount,
    currency: 'USD',
    description: getWalletTransactionDescription(tx),
    status: 'completed',
    createdAt: tx.created_at,
    source: 'wallet' as const,
  }));

  const purchaseTxns: CombinedTransaction[] = purchases.map((p) => ({
    id: p.id,
    type: 'purchase',
    amount: estimateCreditsFromSku(p.product_sku),
    currency: p.currency,
    description: `${p.product_sku.replace(/_/g, ' ')}`,
    status: mapPurchaseStatus(p.status),
    createdAt: p.created_at,
    source: 'purchase' as const,
  }));

  const combined = [...walletTxns, ...purchaseTxns].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return combined;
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
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {},
  listContent: {
    gap: 8,
    paddingBottom: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {},
  emptyContainer: {
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  emptyText: {},
  emptySubtext: {
    textAlign: 'center',
    paddingHorizontal: 24,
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