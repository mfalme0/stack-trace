import React from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { AlertModal } from '@stack-trace/design-system';
import { apiClient } from '@/api/client';
import { MatchCard } from './MatchCard';
import { Matches, Match } from '@stack-trace/contracts';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components';

interface MatchListProps {
  onRefresh?: () => void;
  onNewMatch?: (userName?: string) => void;
}

export function MatchList({ onRefresh, onNewMatch }: MatchListProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const [unmatchConfirmMatchId, setUnmatchConfirmMatchId] = React.useState<string | null>(null);
  const [unmatchLoading, setUnmatchLoading] = React.useState<string | null>(null);
  const [openChatLoading, setOpenChatLoading] = React.useState<string | null>(null);
  const [lastMatchesCount, setLastMatchesCount] = React.useState(0);

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useQuery({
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

  // Detect new matches
  React.useEffect(() => {
    if (matches.length > lastMatchesCount && lastMatchesCount > 0 && onNewMatch) {
      const newMatch = matches[0]; // Most recent match is first
      const otherUser = newMatch?.other_user;
      if (otherUser?.display_name) {
        onNewMatch(otherUser.display_name);
      } else {
        onNewMatch();
      }
    }
    setLastMatchesCount(matches.length);
  }, [matches, lastMatchesCount, onNewMatch]);

  const unmatchMutation = useMutation({
    mutationFn: async (matchId: string) => {
      await apiClient.delete(`/matches/${matchId}`);
      return matchId;
    },
    onSuccess: (matchId) => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      setUnmatchLoading(null);
      setUnmatchConfirmMatchId(null);
    },
    onError: () => {
      setUnmatchLoading(null);
    },
  });

  const handleUnmatch = (matchId: string) => {
    setUnmatchConfirmMatchId(matchId);
  };

  const handleUnmatchConfirm = () => {
    if (unmatchConfirmMatchId) {
      setUnmatchLoading(unmatchConfirmMatchId);
      unmatchMutation.mutate(unmatchConfirmMatchId);
    }
  };

  const getConversationMutation = useMutation({
    mutationFn: async (matchId: string) => {
      const response = await apiClient.post(`/matches/${matchId}/conversation`);
      return response.data as { conversation_id: string };
    },
    onSuccess: (data) => {
      router.push(`/conversation/${data.conversation_id}` as any);
      setOpenChatLoading(null);
    },
    onError: () => {
      setOpenChatLoading(null);
    },
  });

  const handleOpenChat = (matchId: string) => {
    setOpenChatLoading(matchId);
    getConversationMutation.mutate(matchId);
  };

  const handleRefresh = () => {
    refetch();
    onRefresh?.();
  };

  const renderMatch = ({ item }: { item: Match }) => (
    <MatchCard
      match={item}
      onPress={() => handleOpenChat(item.id)}
      onUnmatch={() => handleUnmatch(item.id)}
      onChat={() => handleOpenChat(item.id)}
      unmatchLoading={unmatchLoading === item.id}
      chatLoading={openChatLoading === item.id}
    />
  );

  if (isLoading && matches.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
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
        <Text style={styles.emptyText}>Start discovering!</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
              {isFetchingNextPage && (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              )}
            </View>
          )
        }
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
      />
      <AlertModal
        visible={!!unmatchConfirmMatchId}
        onClose={() => setUnmatchConfirmMatchId(null)}
        title="Unmatch"
        message="Are you sure you want to unmatch? This cannot be undone and you won't be able to message each other anymore."
        confirmText="Unmatch"
        cancelText="Cancel"
        onConfirm={handleUnmatchConfirm}
        variant="danger"
        testID="unmatch-confirm-modal"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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