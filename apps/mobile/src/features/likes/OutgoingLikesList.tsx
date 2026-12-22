import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { useTheme } from '@/theme/ThemeProvider';
import { OutgoingLikes, OutgoingLike } from '@stack-trace/contracts';
import { LikeCard } from './LikeCard';
import { Button } from '@/components';

interface OutgoingLikesListProps {
  onProfilePress?: (profileId: string) => void;
}

export function OutgoingLikesList({ onProfilePress }: OutgoingLikesListProps) {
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
    queryKey: ['likes', 'outgoing'],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '20');
      const response = await apiClient.get(`/likes/outgoing?${params.toString()}`);
      return response.data as OutgoingLikes;
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
  });

  const likes = data?.pages.flatMap((page) => page.likes) || [];

  const handleRefresh = () => {
    refetch();
  };

  const renderLike = ({ item }: { item: OutgoingLike }) => (
    <LikeCard
      item={item}
      isIncoming={false}
      onProfilePress={onProfilePress}
    />
  );

  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={styles.footer} testID="outgoing-likes-footer">
        {isFetchingNextPage && (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        )}
      </View>
    );
  };

  if (isLoading && likes.length === 0) {
    return (
      <View style={styles.loadingContainer} testID="outgoing-likes-loading">
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading your likes...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer} testID="outgoing-likes-error">
        <Text style={styles.errorText}>Failed to load your likes</Text>
        <Button title="Retry" onPress={handleRefresh} variant="primary" />
      </View>
    );
  }

  if (likes.length === 0) {
    return (
      <View style={styles.emptyContainer} testID="outgoing-likes-empty">
        <Text style={styles.emptyTitle}>You haven't liked anyone yet</Text>
        <Text style={styles.emptyText}>
          Start discovering people and like their profiles.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={likes}
      renderItem={renderLike}
      keyExtractor={(item) => item.recipient_user_id}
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
      testID="outgoing-likes-list"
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