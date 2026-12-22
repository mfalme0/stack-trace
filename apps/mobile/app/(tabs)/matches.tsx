import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button, Card, Avatar } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { Matches } from '@stack-trace/contracts';

export default function MatchesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['matches'],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '20');
      const response = await apiClient.get(`/matches?${params.toString()}`);
      return response.data as Matches;
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
  });

  const matches = data?.pages.flatMap((page) => page.matches) || [];

  const unmatchMutation = useMutation({
    mutationFn: async (matchId: string) => {
      await apiClient.delete(`/matches/${matchId}`);
      return matchId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const handleUnmatch = (matchId: string) => {
    Alert.alert(
      'Unmatch',
      'Are you sure you want to unmatch? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Unmatch', style: 'destructive', onPress: () => unmatchMutation.mutate(matchId) },
      ]
    );
  };

  const handleOpenChat = (conversationId: string) => {
    router.push(`/conversation/${conversationId}` as any);
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['matches'] });
  };

  const renderMatch = ({ item }: { item: Matches['matches'][0] }) => (
    <Card style={styles.matchCard} variant="elevated" padding="md" onPress={() => handleOpenChat(item.conversation_id)}>
      <View style={styles.matchContent}>
        <Avatar
          source={item.other_user.photos?.[0] ? { uri: item.other_user.photos[0] } : undefined}
          name={item.other_user.display_name}
          size="xl"
        />
        <View style={styles.matchInfo}>
          <Text style={styles.matchName}>{item.other_user.display_name}, {item.other_user.age}</Text>
          {item.other_user.coarse_location_label && (
            <Text style={styles.matchLocation}>📍 {item.other_user.coarse_location_label}</Text>
          )}
          {item.other_user.relationship_intention && (
            <Text style={styles.matchIntention}>{item.other_user.relationship_intention}</Text>
          )}
        </View>
      </View>

      <View style={styles.matchActions}>
        <Button
          title="Chat"
          onPress={() => handleOpenChat(item.conversation_id)}
          variant="primary"
          size="sm"
          fullWidth
        />
        <Button
          title="Unmatch"
          onPress={() => handleUnmatch(item.id)}
          variant="danger"
          size="sm"
          fullWidth
        />
      </View>
    </Card>
  );

  if (isLoading && matches.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading matches...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load matches</Text>
        <Button title="Retry" onPress={handleRefresh} variant="primary" />
      </View>
    );
  }

  if (matches.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No matches yet</Text>
        <Text style={styles.emptyText}>
          When you like someone and they like you back, you'll match and can start chatting!
        </Text>
        <Button title="Go Discover" onPress={() => router.push('/(tabs)/discover' as any)} variant="primary" />
      </View>
    );
  }

  return (
    <FlatList
      data={matches}
      renderItem={renderMatch}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={handleRefresh}
          colors={[theme.colors.primary]}
        />
      }
      ListFooterComponent={
        hasNextPage && (
          <View style={styles.footer}>
            {isFetchingNextPage && <Text style={styles.loadingMore}>Loading more...</Text>}
          </View>
        )
      }
      onEndReached={() => hasNextPage && fetchNextPage()}
      onEndReachedThreshold={0.5}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  matchCard: {
    // Card handles styling
  },
  matchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
  },
  matchInfo: {
    flex: 1,
    gap: 4,
  },
  matchName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  matchLocation: {
    fontSize: 13,
    color: '#B0B0B0',
  },
  matchIntention: {
    fontSize: 13,
    color: '#BB86FC',
  },
  matchActions: {
    flexDirection: 'row',
    gap: 8,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  loadingMore: {
    fontSize: 13,
    color: '#888888',
  },
});