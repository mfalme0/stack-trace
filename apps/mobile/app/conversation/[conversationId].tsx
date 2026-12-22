import { View, Text, StyleSheet, FlatList, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button, Input, Avatar } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { useState, useEffect, useRef } from 'react';
import { Messages, Message } from '@stack-trace/contracts';

export default function ConversationScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();

  const [messageText, setMessageText] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const flatListRef = useRef<FlatList<Message>>(null);
  const isNearBottom = useRef(true);

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '50');
      const response = await apiClient.get(`/conversations/${conversationId}/messages?${params.toString()}`);
      return response.data as Messages;
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
    enabled: !!conversationId,
  });

  const messages = data?.pages.flatMap((page) => page.messages).reverse() || [];

  const sendMessageMutation = useMutation({
    mutationFn: async (body: string) => {
      const clientMessageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const response = await apiClient.post(`/conversations/${conversationId}/messages`, {
        body,
        message_type: 'text',
        client_message_id: clientMessageId,
      });
      return response.data;
    },
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/conversations/${conversationId}/read`);
    },
  });

  useEffect(() => {
    if (messages.length > 0) {
      markAsReadMutation.mutate();
    }
  }, [messages.length]);

  const handleSend = () => {
    if (messageText.trim()) {
      sendMessageMutation.mutate(messageText.trim());
    }
  };

  const handleKeyPress = ({ nativeEvent }: any) => {
    if (nativeEvent.key === 'Enter' && !nativeEvent.shiftKey) {
      handleSend();
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwn = item.sender_user_id === queryClient.getQueryData(['auth'])?.user?.id;
    const isUnread = !isOwn && !item.deleted_at;

    return (
      <View
        style={[
          styles.messageContainer,
          isOwn ? styles.ownMessage : styles.otherMessage,
        ]}
      >
        {!isOwn && (
          <Avatar
            source={item.sender?.display_name ? undefined : undefined}
            name={item.sender?.display_name}
            size="sm"
            style={styles.senderAvatar}
          />
        )}
        <View style={[
          styles.messageBubble,
          isOwn ? styles.ownBubble : styles.otherBubble,
          isUnread && styles.unreadBubble,
        ]}>
          {item.body && <Text style={[
            styles.messageText,
            isOwn ? styles.ownText : styles.otherText,
          ]}>{item.body}</Text>}
          <Text style={[
            styles.messageTime,
            isOwn ? styles.ownTime : styles.otherTime,
          ]}>
            {formatTime(item.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  if (isLoading && messages.length === 0) {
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
        <Button title="Retry" onPress={() => queryClient.invalidateQueries({ queryKey: ['messages', conversationId] })} variant="primary" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        inverted
        onContentSizeChange={() => {
          if (isNearBottom.current) {
            flatListRef.current?.scrollToEnd({ animated: true });
          }
        }}
        onScroll={(e) => {
          const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
          const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;
          isNearBottom.current = distanceFromBottom < 100;
        }}
        ListHeaderComponent={
          hasNextPage && (
            <View style={styles.loadMoreContainer}>
              <Button
                title="Load earlier messages"
                onPress={() => fetchNextPage()}
                variant="ghost"
                size="sm"
                disabled={isFetchingNextPage}
              />
            </View>
          )
        }
      />

      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <Input
            placeholder="Message"
            value={messageText}
            onChangeText={setMessageText}
            onKeyPress={handleKeyPress}
            multiline
            numberOfLines={4}
            style={styles.messageInput}
            autoFocus
          />
          <Button
            title="Send"
            onPress={handleSend}
            loading={sendMessageMutation.isPending}
            variant="primary"
            size="sm"
            disabled={!messageText.trim() || sendMessageMutation.isPending}
            style={styles.sendButton}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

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
  listContent: {
    padding: 16,
    gap: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    gap: 8,
    maxWidth: '85%',
  },
  ownMessage: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  otherMessage: {
    alignSelf: 'flex-start',
  },
  senderAvatar: {
    marginBottom: 4,
  },
  messageBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    minWidth: 50,
    maxWidth: '80%',
  },
  ownBubble: {
    backgroundColor: '#BB86FC',
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#242424',
    borderBottomLeftRadius: 4,
  },
  unreadBubble: {
    borderWidth: 1,
    borderColor: '#BB86FC',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  ownText: {
    color: '#0A0A0A',
  },
  otherText: {
    color: '#F5F5F5',
  },
  messageTime: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
  },
  ownTime: {
    color: 'rgba(10,10,10,0.6)',
  },
  otherTime: {
    color: 'rgba(245,245,245,0.5)',
  },
  inputContainer: {
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#333333',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  messageInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: '#0A0A0A',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#F5F5F5',
  },
  sendButton: {
    marginBottom: 4,
    marginLeft: 4,
  },
  loadMoreContainer: {
    padding: 16,
    alignItems: 'center',
  },
});