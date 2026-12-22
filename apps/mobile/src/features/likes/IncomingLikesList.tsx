import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { useTheme } from '@/theme/ThemeProvider';
import { IncomingLikes, IncomingLike } from '@stack-trace/contracts';
import { LikeCard } from './LikeCard';
import { Button } from '@/components';

interface IncomingLikesListProps {
  onLikeBack: (profileId: string, type: 'regular' | 'super') => void;
  onPass: (profileId: string) => void;
  onProfilePress?: (profileId: string) => void;
}

export function IncomingLikesList({
  onLikeBack,
  onPass,
  onProfilePress,
}: IncomingLikesListProps) {
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['likes', 'incoming'],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '20');
      const response = await apiClient.get(`/likes/incoming?${params.toString()}`);
      return response.data as IncomingLikes;
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
  });

  const likes = data?.pages.flatMap((page) => page.likes) || [];

  const handleRefresh = () => {
    refetch();
  };

  const renderLike = ({ item }: { item: IncomingLike }) => (
    <LikeCard
      item={item}
      isIncoming={true}
      onLikeBack={onLikeBack}
      onPass={onPass}
      onProfilePress={onProfilePress}
    />
  );

  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={styles.footer} testID="incoming-likes-footer">
        {isFetchingNextPage && (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        )}
      </View>
    );
  };

  if (isLoading && likes.length === 0) {
    return (
      <View style={styles.loadingContainer} testID="incoming-likes-loading">
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading incoming likes...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer} testID="incoming-likes-error">
        <Text style={styles.errorText}>Failed to load incoming likes</Text>
        <Button title="Retry" onPress={handleRefresh} variant="primary" />
      </View>
    );
  }

  if (likes.length === 0) {
    return (
      <View style={styles.emptyContainer} testID="incoming-likes-empty">
        <Text style={styles.emptyTitle}>No incoming likes yet</Text>
        <Text style={styles.emptyText}>
          When someone likes you, they'll appear here for free!
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={likes}
      renderItem={renderLike}
      keyExtractor={(item) => item.actor_user_id}
      contentContainerStyle={styles.listContent}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={handleRefresh}
          colors={[theme.colors.primary]}
        />
      }
      ListFooterComponent={renderFooter}
      onEndReached={() => hasNextPage && fetchNextPage()}
      onEndReachedThreshold={0.5}
      testID="incoming-likes-list"
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F5F5F5',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#B0B0B0',
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 100,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
});