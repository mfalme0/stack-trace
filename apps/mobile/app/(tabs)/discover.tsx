import { View, Text, StyleSheet } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient } from '@/api/client';
import { Button } from '@stack-trace/design-system';
import { SlidersHorizontal } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { VerifiedGuard } from '@/components/VerifiedGuard';
import { DiscoveryFeed, FiltersSheet } from '@/features/discovery';

export default function DiscoverScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors, spacing, typography } = useTheme();
  const [showFilters, setShowFilters] = useState(false);

  // Fetch super like credits from wallet
  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet');
      return response.data as { superLikeCredits: number };
    },
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const superLikeCredits = wallet?.superLikeCredits ?? 0;

  const handleSuperLikeUsed = () => {
    queryClient.invalidateQueries({ queryKey: ['wallet'] });
  };

  const handleFilterClose = () => {
    setShowFilters(false);
    // Refresh discovery feed after filter changes
    queryClient.invalidateQueries({ queryKey: ['discovery'] });
  };

  return (
    <VerifiedGuard>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Discover</Text>
          </View>
          <View style={styles.headerRight}>
            <Button
              variant="ghost"
              size="sm"
              onPress={() => setShowFilters(true)}
              accessibilityLabel="Discovery filters"
              leftIcon={<SlidersHorizontal size={20} color={colors.text.secondary} strokeWidth={2} />}
              style={styles.filterButton}
            >
              <Text style={styles.filterButtonText}>Filters</Text>
            </Button>
          </View>
        </View>

        <DiscoveryFeed
          superLikeCredits={superLikeCredits}
          onSuperLikePress={handleSuperLikeUsed}
        />

        {showFilters && (
          <FiltersSheet
            onClose={handleFilterClose}
          />
        )}
      </View>
    </VerifiedGuard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingTop: 50,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F5F5F5',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B0B0B0',
  },
});