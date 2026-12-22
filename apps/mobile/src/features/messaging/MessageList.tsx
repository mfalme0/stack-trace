import { View, FlatList, StyleSheet, RefreshControl, Platform, forwardRef, useImperativeHandle } from 'react-native';
import { useRef } from 'react';
import { Message } from '@stack-trace/contracts';
import { MessageBubble } from './MessageBubble';
import { useTheme } from '@/hooks/useTheme';

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  onMessagePress?: (message: Message) => void;
  onMessageLongPress?: (message: Message) => void;
  deliveryStatusMap?: Map<string, 'sending' | 'sent' | 'delivered' | 'read'>;
  scrollToBottom?: () => void;
  inverted?: boolean;
}

interface MessageListRef {
  scrollToBottom: () => void;
  scrollToTop: () => void;
  scrollToMessage: (messageId: string) => void;
}

const MessageList = forwardRef<MessageListRef, MessageListProps>(
  (
    {
      messages,
      currentUserId,
      onLoadMore,
      hasMore,
      isLoadingMore,
      onMessagePress,
      onMessageLongPress,
      deliveryStatusMap,
      scrollToBottom,
      inverted = true,
    },
    ref
  ) => {
    const { colors, spacing } = useTheme();
    const flatListRef = useRef<FlatList<Message>>(null);

    useImperativeHandle(ref, () => ({
      scrollToBottom: () => {
        flatListRef.current?.scrollToEnd({ animated: true });
      },
      scrollToTop: () => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      },
      scrollToMessage: (messageId: string) => {
        const index = messages.findIndex(m => m.id === messageId);
        if (index >= 0) {
          flatListRef.current?.scrollToIndex({ index, animated: true });
        }
      },
    }));

    const renderMessage = ({ item, index }: { item: Message; index: number }) => {
      const isOwn = item.sender_user_id === currentUserId;
      const showAvatar = !isOwn && (index === 0 || messages[index - 1]?.sender_user_id !== item.sender_user_id);
      const showTime = index === messages.length - 1 || messages[index + 1]?.sender_user_id !== item.sender_user_id;
      const deliveryStatus = isOwn ? deliveryStatusMap?.get(item.id) : undefined;

      return (
        <MessageBubble
          key={item.id}
          message={item}
          isOwn={isOwn}
          showAvatar={showAvatar}
          showTime={showTime}
          deliveryStatus={deliveryStatus}
          onPress={() => onMessagePress?.(item)}
          onLongPress={() => onMessageLongPress?.(item)}
        />
      );
    };

    const renderLoadMore = () => {
      if (!hasMore) return null;

      return (
        <View style={styles.loadMoreContainer} onClick={onLoadMore}>
          <View
            style={[
              styles.loadMoreButton,
              { backgroundColor: colors.surface.secondary },
            ]}
          >
            <Text
              style={[
                styles.loadMoreText,
                { color: colors.text.secondary },
              ]}
            >
              {isLoadingMore ? 'Loading...' : 'Load earlier messages'}
            </Text>
          </View>
        </View>
      );
    };

    const renderEmpty = () => (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.emptyText, { color: colors.text.tertiary }]}>
          No messages yet. Start the conversation!
        </Text>
      </View>
    );

    const onContentSizeChange = () => {
      if (inverted && scrollToBottom) {
        scrollToBottom();
      }
    };

    const onScroll = (e: any) => {
      if (!inverted) return;
      const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
      const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;
      if (distanceFromBottom < 50 && hasMore && !isLoadingMore) {
        onLoadMore();
      }
    };

    return (
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: spacing[4], paddingVertical: spacing[3] },
        ]}
        inverted={inverted}
        onContentSizeChange={onContentSizeChange}
        onScroll={onScroll}
        ListHeaderComponent={renderLoadMore}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={20}
      />
    );
  }
);

MessageList.displayName = 'MessageList';

const styles = StyleSheet.create({
  listContent: {
    gap: 4,
  },
  loadMoreContainer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  loadMoreButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 160,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 13,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default MessageList;