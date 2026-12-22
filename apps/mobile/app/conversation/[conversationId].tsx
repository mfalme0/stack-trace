import { View, Text, StyleSheet, Platform, Keyboard, Alert, RefreshControl } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient, useMutation, useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Message, Conversation, SendMessageInput } from '@stack-trace/contracts';
import { apiClient } from '@/api/client';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@stack-trace/design-system';
import {
  MessageList,
  MessageComposer,
  ConversationHeader,
  useRealtime,
} from '@/features/messaging';

const ConversationScreenInner = forwardRef<any, any>((_props, forwardedRef) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const { user: currentUser } = useAuth();
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();

  const [messageText, setMessageText] = useState('');
  const [optimisticMessages, setOptimisticMessages] = useState<Map<string, Message>>(new Map());
  const [deliveryStatusMap, setDeliveryStatusMap] = useState<Map<string, 'sending' | 'sent' | 'delivered' | 'read'>>(new Map());
  const [showOptions, setShowOptions] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);

  const flatListRef = useRef<any>(null);
  const isNearBottomRef = useRef(true);
  const scrollToBottomRef = useRef<() => void>(() => {});
  const hasScrolledToBottomRef = useRef(false);

  // Expose scrollToBottom to parent ref
  useImperativeHandle(forwardedRef, () => ({
    scrollToBottom: () => {
      flatListRef.current?.scrollToEnd({ animated: true });
    },
  }));

  // Fetch conversation details
  const { data: conversationData, isLoading: conversationLoading } = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: async () => {
      const response = await apiClient.get(`/conversations/${conversationId}`);
      return response.data as Conversation;
    },
    enabled: !!conversationId,
    staleTime: 30000,
  });

  useEffect(() => {
    if (conversationData) {
      setConversation(conversationData);
    }
  }, [conversationData]);

  // Fetch messages with cursor pagination
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['messages', conversationId],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '50');
      const response = await apiClient.get(`/conversations/${conversationId}/messages?${params.toString()}`);
      return response.data as { messages: Message[]; next_cursor: string | null; has_more: boolean };
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
    enabled: !!conversationId,
  });

  // Combine server messages with optimistic messages
  const serverMessages = data?.pages.flatMap((page) => page.messages).reverse() || [];
  const allMessages = [...serverMessages];

  // Insert optimistic messages that aren't yet in server messages
  optimisticMessages.forEach((msg, clientMessageId) => {
    const exists = serverMessages.some(m => m.client_message_id === clientMessageId);
    if (!exists) {
      allMessages.push(msg);
    }
  });

  // Sort by created_at
  allMessages.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/conversations/${conversationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  // Mark as read when messages load
  useEffect(() => {
    if (allMessages.length > 0 && conversation?.unread_count > 0) {
      markAsReadMutation.mutate();
    }
  }, [allMessages.length, conversation?.unread_count]);

  // Send message mutation with optimistic update
  const sendMessageMutation = useMutation({
    mutationFn: async (body: string) => {
      const clientMessageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
      const payload: SendMessageInput = {
        body,
        message_type: 'text',
        client_message_id: clientMessageId,
      };
      const response = await apiClient.post(`/conversations/${conversationId}/messages`, payload);
      return { clientMessageId, serverMessage: response.data as Message };
    },
    onMutate: async (body) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['messages', conversationId] });

      const clientMessageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
      const optimisticMessage: Message = {
        id: `temp-${clientMessageId}`,
        conversation_id: conversationId!,
        sender_user_id: currentUser?.id || '',
        client_message_id: clientMessageId,
        body,
        message_type: 'text',
        moderation_status: 'pending',
        created_at: new Date().toISOString(),
        edited_at: null,
        deleted_at: null,
        sender: currentUser ? { id: currentUser.id, display_name: 'You' } : undefined,
      };

      // Add optimistic message
      setOptimisticMessages((prev) => new Map(prev).set(clientMessageId, optimisticMessage));
      setDeliveryStatusMap((prev) => new Map(prev).set(clientMessageId, 'sending'));

      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 50);

      return { clientMessageId };
    },
    onSuccess: (result, _body, context) => {
      const { clientMessageId } = result;
      const previousClientMessageId = context?.clientMessageId;

      // Update delivery status
      setDeliveryStatusMap((prev) => {
        const next = new Map(prev);
        next.set(clientMessageId, 'sent');
        // Update to delivered after a short delay
        setTimeout(() => {
          setDeliveryStatusMap((p) => {
            const n = new Map(p);
            n.set(clientMessageId, 'delivered');
            return n;
          });
        }, 500);
        return next;
      });

      // Replace optimistic message with server message
      setOptimisticMessages((prev) => {
        const next = new Map(prev);
        next.delete(previousClientMessageId);
        return next;
      });

      // Invalidate queries to sync
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (error, _body, context) => {
      const clientMessageId = context?.clientMessageId;
      if (clientMessageId) {
        setDeliveryStatusMap((prev) => {
          const next = new Map(prev);
          next.set(clientMessageId, 'sent'); // Keep as sent but show error
          return next;
        });
      }
      Alert.alert('Failed to send', 'Your message could not be sent. Please try again.');
    },
  });

  // WebSocket realtime connection
  const handleMessageCreated = useCallback((message: Message) => {
    // Check if this is our own optimistic message being acknowledged
    const isOwnOptimistic = optimisticMessages.has(message.client_message_id);
    if (isOwnOptimistic) return; // Will be handled by onSuccess

    // Add new message from other user
    queryClient.setQueryData(['messages', conversationId], (old: any) => {
      if (!old) return old;
      const exists = old.pages.some((page: any) =>
        page.messages.some((m: Message) => m.id === message.id)
      );
      if (exists) return old;

      return {
        ...old,
        pages: [
          ...old.pages.slice(0, -1),
          {
            ...old.pages[old.pages.length - 1],
            messages: [...old.pages[old.pages.length - 1].messages, message],
          },
        ],
      };
    });
  }, [conversationId, optimisticMessages, queryClient]);

  const handleMessageAcknowledged = useCallback((clientMessageId: string, serverMessage: Message) => {
    setDeliveryStatusMap((prev) => {
      const next = new Map(prev);
      next.set(clientMessageId, 'delivered');
      return next;
    });

    setOptimisticMessages((prev) => {
      const next = new Map(prev);
      next.delete(clientMessageId);
      return next;
    });

    queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
    queryClient.invalidateQueries({ queryKey: ['conversations'] });
  }, [conversationId, queryClient]);

  const handleMessageRead = useCallback((messageIds: string[]) => {
    setDeliveryStatusMap((prev) => {
      const next = new Map(prev);
      messageIds.forEach((id) => {
        if (next.has(id)) {
          next.set(id, 'read');
        }
      });
      return next;
    });

    queryClient.invalidateQueries({ queryKey: ['conversations'] });
  }, [queryClient]);

  const { isConnected } = useRealtime({
    conversationId: conversationId || '',
    onMessageCreated: handleMessageCreated,
    onMessageAcknowledged: handleMessageAcknowledged,
    onMessageRead: handleMessageRead,
    enabled: !!conversationId && !!currentUser,
  });

  const scrollToBottom = useCallback(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, []);

  const handleSend = useCallback(() => {
    if (messageText.trim() && !sendMessageMutation.isPending) {
      sendMessageMutation.mutate(messageText.trim());
      setMessageText('');
    }
  }, [messageText, sendMessageMutation]);

  const handleKeyPress = useCallback(({ nativeEvent }: any) => {
    if (nativeEvent.key === 'Enter' && !nativeEvent.shiftKey) {
      nativeEvent.preventDefault?.();
      handleSend();
    }
  }, [handleSend]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const onContentSizeChange = useCallback(() => {
    if (isNearBottomRef.current) {
      scrollToBottom();
    }
  }, [scrollToBottom]);

  const onScroll = useCallback((e: any) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;
    isNearBottomRef.current = distanceFromBottom < 100;
  }, []);

  const handleMessagePress = useCallback((message: Message) => {
    // Handle message press (e.g., copy, reply, etc.)
  }, []);

  const handleMessageLongPress = useCallback((message: Message) => {
    const isOwn = message.sender_user_id === currentUser?.id;
    if (isOwn) {
      Alert.alert(
        'Message Options',
        '',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              // TODO: Implement delete
            },
          },
        ]
      );
    }
  }, [currentUser?.id]);

  if (conversationLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading conversation...</Text>
      </View>
    );
  }

  if (isLoading && allMessages.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load messages</Text>
        <Button title="Retry" onPress={() => refetch()} variant="primary" />
      </View>
    );
  }

  const otherUser = conversation?.other_user;

  return (
    <View style={styles.container}>
      {conversation && (
        <ConversationHeader
          conversation={conversation}
          onPress={() => otherUser && router.push(`/profile/${otherUser.id}`)}
          onBackPress={() => router.back()}
        />
      )}

      <View style={styles.listContainer}>
        <MessageList
          ref={flatListRef}
          messages={allMessages}
          currentUserId={currentUser?.id || ''}
          onLoadMore={handleLoadMore}
          hasMore={hasNextPage}
          isLoadingMore={isFetchingNextPage}
          onMessagePress={handleMessagePress}
          onMessageLongPress={handleMessageLongPress}
          deliveryStatusMap={deliveryStatusMap}
          scrollToBottom={scrollToBottom}
          inverted={true}
        />

        {/* Connection status indicator */}
        {!isConnected && (
          <View style={styles.reconnectBanner}>
            <Text style={styles.reconnectText}>Reconnecting...</Text>
          </View>
        )}
      </View>

      <MessageComposer
        value={messageText}
        onChangeText={setMessageText}
        onSend={handleSend}
        disabled={sendMessageMutation.isPending}
        loading={sendMessageMutation.isPending}
        placeholder="Message"
        autoFocus={true}
      />
    </View>
  );
});

ConversationScreenInner.displayName = 'ConversationScreen';

export default ConversationScreenInner;

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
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
  listContainer: {
    flex: 1,
  },
  reconnectBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#BB86FC',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    zIndex: 100,
  },
  reconnectText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0A0A0A',
  },
});