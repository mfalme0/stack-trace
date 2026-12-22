import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { WalletBalance, SuperLikePacks, PurchaseButton, TransactionHistory } from '@/features/payments';
import { 
  FadeIn, 
  SlideIn, 
  PressableScale,
  ScaleIn,
  StaggeredList 
} from '@stack-trace/design-system/motion';
import { useTheme } from '@/hooks/useTheme';
import { Wallet, SuperLikePacks as SuperLikePacksType, WalletTransactions, Purchase, SuperLikePack } from '@stack-trace/contracts';
import { paymentService } from '@/services/payments';
import { useState, useCallback, useEffect } from 'react';

export default function PurchasesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const [selectedPack, setSelectedPack] = useState<SuperLikePack | null>(null);
  const [purchaseModalVisible, setPurchaseModalVisible] = useState(false);

  const { data: wallet, isLoading: walletLoading, refetch: refetchWallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet');
      return response.data as Wallet;
    },
  });

  const { data: packsData, isLoading: packsLoading } = useQuery({
    queryKey: ['superlike-packs'],
    queryFn: async () => {
      const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
      const response = await apiClient.get(`/superlikes/packs?platform=${platform}`);
      return response.data as SuperLikePacksType;
    },
  });

  const { data: transactionsData } = useQuery({
    queryKey: ['wallet-transactions'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet/transactions?limit=50');
      return response.data as WalletTransactions;
    },
  });

  const { data: purchasesData } = useQuery({
    queryKey: ['purchases'],
    queryFn: async () => {
      const response = await apiClient.get('/purchases?limit=50');
      return response.data as { purchases: Purchase[] };
    },
  });

  const packs = packsData?.packs || [];

  const handleSelectPack = useCallback((pack: SuperLikePack) => {
    setSelectedPack(pack);
    setPurchaseModalVisible(true);
  }, []);

  const handlePurchaseComplete = useCallback(async (success: boolean) => {
    if (success) {
      await queryClient.invalidateQueries({ queryKey: ['wallet'] });
      await queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
      await queryClient.invalidateQueries({ queryKey: ['purchases'] });

      if (selectedPack) {
        Alert.alert(
          'Purchase Successful',
          `${selectedPack.credits} Super Likes have been added to your account!`,
          [{ text: 'OK' }]
        );
      }
    }
    setPurchaseModalVisible(false);
    setSelectedPack(null);
  }, [queryClient, selectedPack]);

  const handleCloseModal = useCallback(() => {
    setPurchaseModalVisible(false);
    setSelectedPack(null);
  }, []);

  if (walletLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Wallet Balance with entrance animation */}
      <FadeIn delay={100} duration={400}>
        <SlideIn direction="up" delay={100} distance={20} duration={400}>
          <WalletBalance wallet={wallet} isLoading={walletLoading} />
        </SlideIn>
      </FadeIn>

      {/* Super Like Packs with staggered entrance */}
      <FadeIn delay={200} duration={400}>
        <StaggeredList
          direction="up"
          baseDelay={200}
          staggerDelay={100}
          itemDuration={400}
        >
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Super Like Packs</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Stand out from the crowd. Super Likes let someone know you&apos;re really interested.
            </Text>
            <SuperLikePacks
              packs={packs}
              isLoading={packsLoading}
              onSelectPack={handleSelectPack}
            />
          </View>
        </StaggeredList>
      </FadeIn>

      {/* Transaction History with entrance animation */}
      <FadeIn delay={300} duration={400}>
        <SlideIn direction="up" delay={300} distance={20} duration={400}>
          <TransactionHistory
            walletTransactions={transactionsData?.transactions || []}
            purchases={purchasesData?.purchases || []}
            isLoading={false}
            onViewAll={() => router.push('/purchases/history' as any)}
          />
        </SlideIn>
      </FadeIn>

      {/* Disclaimer */}
      <FadeIn delay={400} duration={400}>
        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimer}>
            Super Likes don&apos;t guarantee a match, reply, or date. They don&apos;t bypass preferences or blocks.
            All purchases are processed securely through {Platform.OS === 'ios' ? 'Apple App Store' : Platform.OS === 'android' ? 'Google Play Store' : 'Stripe / M-Pesa'}.
          </Text>
        </View>
      </FadeIn>

      <PurchaseButton
        pack={selectedPack}
        visible={purchaseModalVisible}
        onClose={() => {
          setPurchaseModalVisible(false);
          setSelectedPack(null);
        }}
        onInitiatePurchase={paymentService.initiatePurchase.bind(paymentService)}
        onPurchaseComplete={async (success: boolean) => {
          if (success) {
            await queryClient.invalidateQueries({ queryKey: ['wallet'] });
            await queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
            await queryClient.invalidateQueries({ queryKey: ['purchases'] });

            if (selectedPack) {
              Alert.alert(
                'Purchase Successful',
                `${selectedPack.credits} Super Likes have been added to your account!`,
                [{ text: 'OK' }]
              );
            }
          }
          setPurchaseModalVisible(false);
          setSelectedPack(null);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 24,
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
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    marginTop: 4,
  },
  disclaimerContainer: {
    marginTop: 8,
    padding: 16,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  disclaimer: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 18,
    textAlign: 'center',
  },
});