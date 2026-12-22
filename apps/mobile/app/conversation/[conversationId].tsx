import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, FlatList, Image } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Button, Input, Avatar } from '@stack-trace/design-system';
import { ArrowLeft, Send, Mic, Image as ImageIcon, MoreVertical, Shield, Check, DoubleCheck } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@stack-trace/api-client';
import { createIdempotencyKey } from '@stack-trace/api-client';
import { useState, useEffect, useRef, useCallback } from 'react';

interface Message {
  id: string;
  content: string;
  senderId: string;
  type: 'text' | 'image' | 'voice' | 'system';
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  createdAt: string;
}

interface Conversation {
  id: string;
  participant: {
    id: string;
    displayName: string;
    age: number;
    photos: Array<{ id: string; url: string; thumbnailUrl: string; isPrimary: boolean }>;
    verificationStatus: string;
  };
}

export default function ConversationScreen() {
  const { colors, spacing, typography } = useTheme();
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const queryClient = useQueryClient();
  const [cursor, setCursor] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const flatListRef = useRef<FlatList>(null);

  const { data: conversation } = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: async () => {
      const response = await api.get<Conversation>(`/conversations/${conversationId}`);
      return response.data;
    },
    enabled: !!conversationId,
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const idempotencyKey = createIdempotencyKey();
      const response = await api.post<Message>(`/conversations/${conversationId}/messages`, { content, type: 'text', idempotencyKey });
      return response.data;
    },
    onSuccess: (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
      scrollToBottom();
    },
  });

  const loadMessages = useCallback(async (beforeCursor?: string, append = false) => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const response = await api.get<{ data: Message[]; nextCursor: string | null }>(`/conversations/${conversationId}/messages`, {
        params: { before: beforeCursor, limit: 30 },
      });
      const newMessages = response.data.data.reverse();
      setMessages((prev) => append ? [...newMessages, ...prev] : newMessages);
      setCursor(response.data.nextCursor);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [conversationId, isLoadingMore]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  const handleSend = (content: string) => {
    if (!content.trim()) return;
    sendMutation.mutate(content);
  };

  const handleLoadMore = () => {
    if (messages.length > 0 && cursor) {
      loadMessages(messages[0].id, true);
    }
  };

  const participant = conversation?.participant;
  const primaryPhoto = participant?.photos.find((p) => p.isPrimary) || participant?.photos[0];

  if (!conversation) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Loading…</Text></View>;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <View style={styles.header}>
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} onPress={() => router.back()} accessibilityLabel="Back" />
        <View style={styles.headerCenter} onPress={() => router.push(`/profile/${participant.id}` as any)}>
          <Avatar
            source={primaryPhoto ? { uri: primaryPhoto.url } : undefined}
            name={participant.displayName}
            size="md"
            status={participant.verificationStatus === 'verified' ? 'online' : undefined}
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{participant.displayName}</Text>
            <Text style={styles.headerStatus}>{participant.verificationStatus === 'verified' ? 'Verified' : 'Online'}</Text>
          </View>
        </View>
        <Button variant="ghost" size="sm" leftIcon={<MoreVertical size={20} color={colors.text.secondary} strokeWidth={2} />} onPress={() => setShowMenu(!showMenu)} accessibilityLabel="More options" />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={scrollToBottom}
        onScroll={({ nativeEvent }) => {
          if (nativeEvent.contentOffset.y < 50 && cursor && !isLoadingMore) {
            handleLoadMore();
          }
        }}
        ListHeaderComponent={
          cursor && (
            <View style={styles.loadMore}>
              {isLoadingMore ? <Text style={styles.loadMoreText}>Loading earlier messages…</Text> : null}
            </View>
          )
        }
        renderItem={({ item }) => <MessageBubble message={item} isOwn={item.senderId !== participant.id} />}
        inverted
      />

      <View style={styles.composer}>
        <Input
          placeholder="Message"
          multiline
          maxLength={4000}
          onSubmitEditing={({ nativeEvent: { text } }) => handleSend(text)}
          leftIcon={<ImageIcon size={20} color={colors.text.tertiary} strokeWidth={2} />}
          rightIcon={
            <Button
              variant="primary"
              size="sm"
              onPress={() => handleSend('')}
              disabled={sendMutation.isPending}
              style={styles.sendBtn}
            >
              <Send size={18} color={colors.background.primary} strokeWidth={2} />
            </Button>
          }
          style={styles.input}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const { colors, spacing, typography } = useTheme();
  const isSystem = message.type === 'system';

  if (isSystem) {
    return (
      <View style={styles.systemMessage}>
        <Text style={styles.systemText}>{message.content}</Text>
      </View>
    );
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <View style={styles.sendingDot} />;
      case 'sent':
        return <Check size={14} color={colors.text.tertiary} strokeWidth={2} />;
      case 'delivered':
        return <DoubleCheck size={14} color={colors.text.tertiary} strokeWidth={2} />;
      case 'read':
        return <DoubleCheck size={14} color={colors.accent.primary} strokeWidth={2} />;
      case 'failed':
        return <Shield size={14} color={colors.semantic.danger.primary} strokeWidth={2} />;
      default:
        return null;
    }
  };

  return (
    <View style={[styles.messageWrapper, { alignItems: isOwn ? 'flex-end' : 'flex-start' }]}>
      <View style={[
        styles.bubble,
        {
          backgroundColor: isOwn ? colors.accent.primary : colors.surface.secondary,
          borderBottomRightRadius: isOwn ? 4 : 16,
          borderBottomLeftRadius: isOwn ? 16 : 4,
        },
      ]}>
        {message.type === 'image' && (
          <Image source={{ uri: message.content }} style={styles.imageMessage} resizeMode="cover" />
        )}
        {message.type === 'text' && (
          <Text style={[
            styles.messageText,
            { color: isOwn ? colors.background.primary : colors.text.primary },
          ]}>
            {message.content}
          </Text>
        )}
        {message.type === 'voice' && (
          <View style={styles.voiceMessage}>
            <Text style={styles.voiceText}>🎵 Voice message</Text>
          </View>
        )}
        <View style={styles.messageMeta}>
          <Text style={[styles.time, { color: isOwn ? 'rgba(10,10,10,0.6)' : colors.text.tertiary }]}>
            {formatTime(message.createdAt)}
          </Text>
          {isOwn && getStatusIcon()}
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerInfo: {
    gap: 2,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  headerStatus: {
    fontSize: 11,
    color: '#00E676',
    fontWeight: '500',
  },
  list: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
  },
  loadMore: {
    padding: 16,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 12,
    color: '#808080',
  },
  messageWrapper: {
    width: '100%',
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    gap: 6,
  },
  imageMessage: {
    width: 200,
    height: 200,
    borderRadius: 12,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  voiceMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  voiceText: {
    fontSize: 14,
    color: '#B0B0B0',
  },
  messageMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  time: {
    fontSize: 10,
  },
  sendingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#808080',
  },
  systemMessage: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  systemText: {
    fontSize: 11,
    color: '#808080',
  },
  composer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#2A2A2A',
    backgroundColor: '#0A0A0A',
  },
  input: {
    flex: 1,
  },
  sendBtn: {
    padding: 8,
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
});