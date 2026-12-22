import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button, Card } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { SuperLikePacks, Wallet, WalletTransactions, Purchase } from '@stack-trace/contracts';
import { useState } from 'react';

export default function PurchasesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet');
      return response.data as Wallet;
    },
  });

  const { data: packs, isLoading: packsLoading } = useQuery({
    queryKey: ['superlike-packs'],
    queryFn: async () => {
      const response = await apiClient.get('/superlikes/packs?platform=ios');
      return response.data as SuperLikePacks;
    },
  });

  const { data: transactions } = useQuery({
    queryKey: ['wallet-transactions'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet/transactions?limit=20');
      return response.data as WalletTransactions;
    },
  });

  const { data: purchases } = useQuery({
    queryKey: ['purchases'],
    queryFn: async () => {
      const response = await apiClient.get('/purchases?limit=20');
      return response.data as { purchases: Purchase[] };
    },
  });

  const [selectedPack, setSelectedPack] = useState<SuperLikePacks['packs'][0] | null>(null);

  const purchaseMutation = useMutation({
    mutationFn: async (pack: SuperLikePacks['packs'][0]) => {
      const idempotencyKey = `purchase-${pack.sku}-${Date.now()}`;
      const response = await apiClient.post('/purchases', {
        product_sku: pack.sku,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        idempotency_key: idempotencyKey,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      setSelectedPack(null);
    },
    onError: (err: any) => {
      Alert.alert('Purchase Failed', err.message || 'Failed to initiate purchase');
    },
  });

  const handlePurchase = (pack: SuperLikePacks['packs'][0]) => {
    setSelectedPack(pack);
    Alert.alert(
      `${pack.display_name}`,
      `${pack.description}\n\n${pack.credits} Super Likes for ${formatPrice(pack.price_minor, pack.currency)}\n\nSuper Likes don't guarantee a match or reply.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Purchase',
          onPress: () => purchaseMutation.mutate(pack),
        },
      ]
    );
  };

  if (walletLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Wallet Balance */}
      <Card style={styles.balanceCard} variant="elevated" padding="lg">
        <Text style={styles.balanceLabel}>Super Like Balance</Text>
        <Text style={styles.balanceAmount}>✨ {wallet?.cached_balance || 0}</Text>
        <Text style={styles.balanceSubtitle}>Credits available</Text>
      </Card>

      {/* Super Like Packs */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Super Like Packs</Text>
        <Text style={styles.sectionSubtitle}>
          Stand out from the crowd. Super Likes let someone know you're really interested.
        </Text>

        {packsLoading ? (
          <View style={styles.loadingPacks}>
            <Text style={styles.loadingText}>Loading packs...</Text>
          </View>
        ) : (
          <View style={styles.packsGrid}>
            {packs?.packs.map((pack) => (
              <Card
                key={pack.sku}
                style={styles.packCard}
                variant="elevated"
                padding="md"
                onPress={() => handlePurchase(pack)}
              >
                <Text style={styles.packName}>{pack.display_name}</Text>
                <Text style={styles.packCredits}>✨ {pack.credits} Super Likes</Text>
                <Text style={styles.packPrice}>{formatPrice(pack.price_minor, pack.currency)}</Text>
                <Text style={styles.packDescription}>{pack.description}</Text>
                <Button
                  title="Buy Now"
                  onPress={() => handlePurchase(pack)}
                  variant="primary"
                  fullWidth
                  size="sm"
                  style={styles.buyButton}
                />
              </Card>
            ))}
          </View>
        )}
      </View>

      {/* Transaction History */}
      {(transactions?.transactions?.length || purchases?.purchases?.length) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <View style={styles.transactionsList}>
            {transactions?.transactions?.map((tx) => (
              <View key={tx.id} style={styles.transactionRow}>
                <View style={styles.txInfo}>
                  <Text style={styles.txType}>
                    {tx.transaction_type === 'purchase_credit' ? '💳 Purchase' :
                     tx.transaction_type === 'superlike_debit' ? '✨ Super Like Sent' :
                     tx.transaction_type === 'refund' ? '↩️ Refund' : tx.transaction_type}
                  </Text>
                  <Text style={styles.txDate}>{formatDate(tx.created_at)}</Text>
                </View>
                <Text style={[
                  styles.txAmount,
                  tx.amount > 0 ? styles.credit : styles.debit,
                ]}>
                  {tx.amount > 0 ? '+' : ''}{tx.amount}
                </Text>
              </View>
            ))}
            {purchases?.purchases?.map((p) => (
              <View key={p.id} style={styles.transactionRow}>
                <View style={styles.txInfo}>
                  <Text style={styles.txType}>💳 {p.product_sku}</Text>
                  <Text style={styles.txDate}>
                    {formatDate(p.created_at)} • {p.status}
                  </Text>
                </View>
                <Text style={[
                  styles.txAmount,
                  styles.credit,
                ]}>
                  +{p.product_sku.includes('5') ? 5 : p.product_sku.includes('15') ? 15 : 30}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.disclaimer}>
        Super Likes don't guarantee a match, reply, or date. They don't bypass preferences or blocks.
        All purchases are processed securely through {Platform.OS === 'ios' ? 'Apple App Store' : 'Google Play Store'}.
      </Text>
    </ScrollView>
  );
}

function formatPrice(minor: number, currency: string): string {
  const major = minor / 100;
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(major);
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-KE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  balanceCard: {
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderColor: '#BB86FC',
    borderWidth: 1,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#888888',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#BB86FC',
  },
  balanceSubtitle: {
    fontSize: 13,
    color: '#888888',
    marginTop: 4,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F5F5',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#888888',
    lineHeight: 20,
  },
  loadingPacks: {
    padding: 24,
    alignItems: 'center',
  },
  packsGrid: {
    gap: 12,
  },
  packCard: {
    // Card handles styling
  },
  packName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F5F5F5',
    marginBottom: 4,
  },
  packCredits: {
    fontSize: 14,
    fontWeight: '600',
    color: '#BB86FC',
    marginBottom: 4,
  },
  packPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F5F5',
    marginBottom: 8,
  },
  packDescription: {
    fontSize: 13,
    color: '#888888',
    marginBottom: 12,
  },
  buyButton: {
    marginTop: 4,
  },
  transactionsList: {
    gap: 8,
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  txInfo: {
    gap: 2,
  },
  txType: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  txDate: {
    fontSize: 12,
    color: '#888888',
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  credit: {
    color: '#4CAF50',
  },
  debit: {
    color: '#F44336',
  },
  disclaimer: {
    marginTop: 24,
    padding: 16,
    fontSize: 12,
    color: '#666666',
    lineHeight: 18,
    textAlign: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
  },
});