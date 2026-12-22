import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Card, Avatar } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { Conversations } from '@stack-trace/contracts';

export default function ChatsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['conversations'],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '20');
      const response = await apiClient.get(`/conversations?${params.toString()}`);
      return response.data as Conversations;
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
  });

  const conversations = data?.pages.flatMap((page) => page.conversations) || [];

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['conversations'] });
  };

  const renderConversation = ({ item }: { item: Conversations['conversations'][0] }) => {
    const lastMessage = item.last_message;
    const hasUnread = item.unread_count > 0;

    return (
      <Card
        style={styles.conversationCard}
        variant="elevated"
        padding="md"
        onPress={() => router.push(`/conversation/${item.id}` as any)}
      >
        <View style={styles.conversationContent}>
          <Avatar
            source={item.other_user.photos?.[0] ? { uri: item.other_user.photos[0] } : undefined}
            name={item.other_user.display_name}
            size="xl"
          />
          <View style={styles.conversationInfo}>
            <View style={styles.conversationHeader}>
              <Text style={styles.conversationName}>{item.other_user.display_name}</Text>
              {lastMessage && (
                <Text style={styles.conversationTime}>
                  {formatTime(lastMessage.created_at)}
                </Text>
              )}
            </View>
            <View style={styles.conversationPreview}>
              {lastMessage ? (
                <>
                  {lastMessage.message_type !== 'text' && (
                    <Text style={styles.mediaPrefix}>
                      {getMediaIcon(lastMessage.message_type)} {lastMessage.message_type}
                    </Text>
                  )}
                  <Text
                    style={[
                      styles.conversationMessage,
                      hasUnread && styles.unreadMessage,
                    ]}
                    numberOfLines={1}
                  >
                    {lastMessage.body || '[Media]'}
                  </Text>
                </>
              ) : (
                <Text style={styles.noMessages}>No messages yet</Text>
              )}
            </View>
          </View>
          {hasUnread && (
            <View style={[styles.unreadBadge, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.unreadBadgeText}>{item.unread_count > 9 ? '9+' : item.unread_count}</Text>
            </View>
          )}
        </View>
      </Card>
    );
  };

  if (isLoading && conversations.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading conversations...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load conversations</Text>
        <Button title="Retry" onPress={handleRefresh} variant="primary" />
      </View>
    );
  }

  if (conversations.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No conversations yet</Text>
        <Text style={styles.emptyText}>
          Match with someone to start chatting!
        </Text>
        <Button title="Go Discover" onPress={() => router.push('/(tabs)/discover' as any)} variant="primary" />
      </View>
    );
  }

  return (
    <FlatList
      data={conversations}
      renderItem={renderConversation}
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

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
}

function getMediaIcon(type: string): string {
  switch (type) {
    case 'image': return '📷';
    case 'audio': return '🎵';
    case 'video': return '🎥';
    case 'file': return '📎';
    default: return '';
  }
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
    gap: 8,
    paddingBottom: 100,
  },
  conversationCard: {
    // Card handles styling
  },
  conversationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  conversationInfo: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  conversationName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  conversationTime: {
    fontSize: 12,
    color: '#888888',
    marginLeft: 8,
  },
  conversationPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mediaPrefix: {
    fontSize: 13,
    color: '#BB86FC',
  },
  conversationMessage: {
    fontSize: 14,
    color: '#B0B0B0',
    flex: 1,
  },
  unreadMessage: {
    fontWeight: '600',
    color: '#F5F5F5',
  },
  noMessages: {
    fontSize: 14,
    color: '#888888',
    fontStyle: 'italic',
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0A0A0A',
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