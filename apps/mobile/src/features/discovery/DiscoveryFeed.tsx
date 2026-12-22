import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { DiscoveryFeed as DiscoveryFeedType, DiscoveryProfile } from '@stack-trace/contracts';
import { CandidateCard } from './CandidateCard';
import { Button } from '@stack-trace/design-system';
import { useTheme } from '@/hooks/useTheme';

// Extended profile type with optional fields that may come from API
interface ExtendedDiscoveryProfile extends DiscoveryProfile {
  interests?: string[];
  profile_prompts?: Array<{ prompt_key: string; answer: string }>;
}

interface DiscoveryFeedProps {
  superLikeCredits?: number;
  onSuperLikePress?: () => void;
  onRefresh?: () => void;
}

export function DiscoveryFeed({
  superLikeCredits = 0,
  onSuperLikePress,
  onRefresh,
}: DiscoveryFeedProps) {
  const queryClient = useQueryClient();
  const { colors, spacing } = useTheme();

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = useQuery({
    queryKey: ['discovery'],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '20');
      const response = await apiClient.get(`/discovery?${params.toString()}`);
      return response.data as DiscoveryFeedType;
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
    retry: (failureCount, error: any) => {
      if (error?.status === 401 || error?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });

  const profiles = data?.pages.flatMap((page) => page.profiles) || [];

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['discovery'] });
    onRefresh?.();
  };

  const handleLike = async (profileId: string, type: 'regular' | 'super' = 'regular') => {
    try {
      await apiClient.post(`/profiles/${profileId}/like`, {
        type,
        idempotencyKey: `${type}-${profileId}-${Date.now()}`,
      });
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
      queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      if (type === 'super' && onSuperLikePress) {
        onSuperLikePress();
      }
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  const handlePass = async (profileId: string) => {
    try {
      await apiClient.post(`/profiles/${profileId}/pass`, {
        idempotencyKey: `pass-${profileId}-${Date.now()}`,
      });
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
    } catch (err) {
      console.error('Pass failed:', err);
    }
  };

  const renderProfile = ({ item }: { item: ExtendedDiscoveryProfile }) => (
    <CandidateCard
      profile={item}
      onLike={handleLike}
      onPass={handlePass}
      superLikeCredits={superLikeCredits}
      onSuperLikePress={onSuperLikePress}
    />
  );

  if (isLoading && profiles.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
          Finding people near you...
        </Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: colors.semantic.danger.primary }]}>
          Failed to load profiles
        </Text>
        <Text style={[styles.errorDetail, { color: colors.text.tertiary }]}>
          {error instanceof Error ? error.message : 'Please try again'}
        </Text>
        <View style={styles.errorActions}>
          <Button
            title="Retry"
            onPress={handleRefresh}
            variant="primary"
            size="md"
            testID="discovery-retry"
          />
        </View>
      </View>
    );
  }

  if (profiles.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
          No one new right now
        </Text>
        <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
          Check back later or adjust your discovery preferences.
        </Text>
        <View style={styles.emptyActions}>
          <Button
            title="Refresh"
            onPress={handleRefresh}
            variant="primary"
            size="md"
            testID="discovery-refresh"
          />
        </View>
      </View>
    );
  }

  return (
    <FlatList
      data={profiles}
      renderItem={renderProfile}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && profiles.length > 0}
          onRefresh={handleRefresh}
          colors={[colors.primary]}
        />
      }
      ListFooterComponent={
        hasNextPage && (
          <View style={styles.footer}>
            {isFetchingNextPage && (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
            {!isFetchingNextPage && (
              <Text style={[styles.footerText, { color: colors.text.tertiary }]}>
                Pull up for more
              </Text>
            )}
          </View>
        )
      }
      onEndReached={() => hasNextPage && fetchNextPage()}
      onEndReachedThreshold={0.5}
      removeClippedSubviews
      maxToRenderPerBatch={10}
      windowSize={10}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: spacing.lg,
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  errorDetail: {
    fontSize: 14,
    textAlign: 'center',
  },
  errorActions: {
    width: '100%',
    maxWidth: 280,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
  emptyActions: {
    width: '100%',
    maxWidth: 280,
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: 120,
  },
  footer: {
    padding: spacing.md,
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    fontSize: 13,
  },
});