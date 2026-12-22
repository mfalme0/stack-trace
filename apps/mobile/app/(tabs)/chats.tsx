import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Avatar } from '@stack-trace/design-system';
import { MessageSquare, RefreshCw, MoreVertical, Bell, BellOff, Shield, Trash2 } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@stack-trace/api-client';
import { useState } from 'react';

interface Conversation {
  id: string;
  participant: {
    id: string;
    displayName: string;
    age: number;
    photos: Array<{ id: string; url: string; thumbnailUrl: string; isPrimary: boolean }>;
    verificationStatus: string;
  };
  lastMessage?: {
    id: string;
    content: string;
    senderId: string;
    type: string;
    createdAt: string;
  };
  unreadCount: number;
  isMuted: boolean;
  updatedAt: string;
}

export default function ChatsScreen() {
  const { colors, spacing, typography } = useTheme();
  const queryClient = useQueryClient();
  const [cursor, setCursor] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['conversations', cursor],
    queryFn: async () => {
      const response = await api.get<{ data: Conversation[]; nextCursor: string | null; hasMore: boolean }>('/conversations', {
        params: { cursor, limit: 20 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1000 * 60 * 1,
  });

  const muteMutation = useMutation({
    mutationFn: async ({ conversationId, mute }: { conversationId: string; mute: boolean }) => {
      await api.post(`/conversations/${conversationId}/${mute ? 'mute' : 'unmute'}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      await api.delete(`/conversations/${conversationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setCursor(null);
    await queryClient.invalidateQueries({ queryKey: ['conversations'] });
    setIsRefreshing(false);
  };

  const conversations = data?.pages.flatMap((page) => page.data) || [];

  const renderConversation = ({ item }: { item: Conversation }) => (
    <ConversationItem
      conversation={item}
      onPress={() => router.push(`/conversation/${item.id}` as any)}
      onMute={() => muteMutation.mutate({ conversationId: item.id, mute: !item.isMuted })}
      onDelete={() => deleteMutation.mutate(item.id)}
    />
  );

  if (isLoading && conversations.length === 0) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Loading conversations…</Text></View>;
  }

  if (error) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Failed to load chats</Text>
        <Button onPress={handleRefresh} style={styles.retryBtn}>
          <RefreshCw size={18} color={colors.background.primary} strokeWidth={2} />
          Try Again
        </Button>
      </View>
    );
  }

  if (conversations.length === 0) {
    return (
      <View style={styles.empty}>
        <MessageSquare size={64} color={colors.text.tertiary} strokeWidth={1.5} />
        <Text style={styles.emptyTitle}>No conversations yet</Text>
        <Text style={styles.emptyText}>Match with someone to start chatting.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chats</Text>
      </View>

      <FlatList
        data={conversations}
        renderItem={renderConversation}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.accent.primary]}
            progressBackgroundColor={colors.surface.primary}
          />
        }
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage && <View style={styles.loadMore}><Text style={styles.loadMoreText}>Loading more…</Text></View>
        }
      />
    </View>
  );
}

interface ConversationItemProps {
  conversation: Conversation;
  onPress: () => void;
  onMute: () => void;
  onDelete: () => void;
}

function ConversationItem({ conversation, onPress, onMute, onDelete }: ConversationItemProps) {
  const { colors, spacing, typography } = useTheme();
  const participant = conversation.participant;
  const primaryPhoto = participant.photos.find((p) => p.isPrimary) || participant.photos[0];
  const lastMessage = conversation.lastMessage;
  const isMuted = conversation.isMuted;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${Math.floor(hours)}h`;
    if (hours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <View style={styles.item} onPress={onPress}>
      <View style={styles.avatarWrapper}>
        <Avatar
          source={primaryPhoto ? { uri: primaryPhoto.url } : undefined}
          name={participant.displayName}
          size="lg"
          status={participant.verificationStatus === 'verified' ? 'online' : undefined}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[styles.name, { fontSize: typography['heading-sm'].size, lineHeight: typography['heading-sm'].lineHeight, fontWeight: typography['heading-sm'].weight, color: colors.text.primary }]}>
            {participant.displayName}
          </Text>
          <Text style={styles.time}>{formatTime(conversation.updatedAt)}</Text>
        </View>

        <View style={styles.previewRow}>
          {lastMessage && (
            <>
              {lastMessage.senderId === participant.id && <Text style={styles.senderIndicator}>● </Text>}
              <Text style={styles.preview} numberOfLines={1}>
                {lastMessage.type === 'image' ? '📷 Photo' : lastMessage.type === 'voice' ? '🎵 Voice message' : lastMessage.content}
              </Text>
            </>
          )}
          {!lastMessage && <Text style={styles.noMessages}>No messages yet</Text>}
        </View>
      </View>

      <View style={styles.trailing}>
        {conversation.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}</Text>
          </View>
        )}
        {isMuted && <BellOff size={18} color={colors.text.tertiary} strokeWidth={2} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F5F5',
  },
  list: {
    paddingHorizontal: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  avatarWrapper: {
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  name: {},
  time: {
    fontSize: 12,
    color: '#808080',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  senderIndicator: {
    fontSize: 10,
    color: '#BB86FC',
  },
  preview: {
    fontSize: 14,
    color: '#B0B0B0',
    flex: 1,
  },
  noMessages: {
    fontSize: 14,
    color: '#808080',
    fontStyle: 'italic',
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  unreadBadge: {
    backgroundColor: '#BB86FC',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#FF5252',
    textAlign: 'center',
  },
  retryBtn: {},
  empty: {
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
  },
  emptyText: {
    fontSize: 14,
    color: '#808080',
    textAlign: 'center',
  },
  loadMore: {
    padding: 16,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 13,
    color: '#808080',
  },
});