import { View, Text, StyleSheet, Image } from 'react-native';
import { Message } from '@stack-trace/contracts';
import { Avatar } from '@/components';
import { useTheme } from '@/hooks/useTheme';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
  showTime: boolean;
  deliveryStatus?: 'sending' | 'sent' | 'delivered' | 'read';
  onPress?: () => void;
  onLongPress?: () => void;
}

export function MessageBubble({
  message,
  isOwn,
  showAvatar = true,
  showTime = true,
  deliveryStatus,
  onPress,
  onLongPress,
}: MessageBubbleProps) {
  const { colors, spacing, typography } = useTheme();

  const isUnread = !isOwn && !message.deleted_at && deliveryStatus !== 'read';

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusIcon = () => {
    if (!isOwn) return null;
    switch (deliveryStatus) {
      case 'sending':
        return (
          <View style={getStyles().statusSending} />
        );
      case 'sent':
        return (
          <View style={getStyles().statusSent} />
        );
      case 'delivered':
        return (
          <View style={getStyles().statusDelivered} />
        );
      case 'read':
        return (
          <View style={getStyles().statusRead} />
        );
      default:
        return null;
    }
  };

  const getStyles = () => StyleSheet.create({
    messageContainer: {
      flexDirection: 'row',
      gap: spacing.sm,
      maxWidth: '85%',
      marginVertical: 2,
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
      flexShrink: 0,
    },
    messageBubbleWrapper: {
      flex: 1,
      maxWidth: '100%',
    },
    ownBubbleWrapper: {
      alignItems: 'flex-end',
    },
    otherBubbleWrapper: {
      alignItems: 'flex-start',
    },
    messageBubble: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 18,
      minWidth: 50,
      maxWidth: '100%',
    },
    ownBubble: {
      backgroundColor: colors.primary,
      borderBottomRightRadius: 4,
    },
    otherBubble: {
      backgroundColor: colors.surfaceElevated,
      borderBottomLeftRadius: 4,
    },
    unreadBubble: {
      borderWidth: 1,
      borderColor: colors.primary,
    },
    messageText: {
      fontSize: typography.fontSize.md,
      lineHeight: typography.lineHeight.md,
    },
    ownText: {
      color: colors.onPrimary,
    },
    otherText: {
      color: colors.onSurface,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 4,
      marginTop: 4,
    },
    messageTime: {
      fontSize: typography.fontSize.xs,
      textAlign: 'right',
    },
    ownTime: {
      color: `${colors.onPrimary}99`, // 60% opacity
    },
    otherTime: {
      color: `${colors.onSurfaceVariant}CC`, // 80% opacity
    },
    statusIcon: {
      width: 14,
      height: 14,
      borderRadius: 7,
      marginLeft: 2,
    },
    statusSending: {
      backgroundColor: `${colors.onPrimary}66`, // 40% opacity
    },
    statusSent: {
      backgroundColor: `${colors.onPrimary}80`, // 50% opacity
    },
    statusDelivered: {
      backgroundColor: `${colors.onPrimary}99`, // 60% opacity
    },
    statusRead: {
      backgroundColor: colors.primary,
    },
  });

  const styles = getStyles();

  return (
    <View
      style={[
        styles.messageContainer,
        isOwn ? styles.ownMessage : styles.otherMessage,
      ]}
    >
      {!isOwn && showAvatar && (
        <Avatar
          name={message.sender?.display_name}
          size="sm"
          style={styles.senderAvatar}
        />
      )}
      <View
        style={[
          styles.messageBubbleWrapper,
          isOwn ? styles.ownBubbleWrapper : styles.otherBubbleWrapper,
        ]}
        onPress={onPress}
        onLongPress={onLongPress}
      >
        <View
          style={[
            styles.messageBubble,
            isOwn ? styles.ownBubble : styles.otherBubble,
            isUnread && styles.unreadBubble,
          ]}
        >
          {message.body && (
            <Text
              style={[
                styles.messageText,
                isOwn ? styles.ownText : styles.otherText,
              ]}
            >
              {message.body}
            </Text>
          )}
          {message.message_type !== 'text' && message.body === null && (
            <Text style={[styles.messageText, isOwn ? styles.ownText : styles.otherText]}>
              [{message.message_type}]
            </Text>
          )}
          {showTime && (
            <View style={styles.timeRow}>
              <Text
                style={[
                  styles.messageTime,
                  isOwn ? styles.ownTime : styles.otherTime,
                ]}
              >
                {formatTime(message.created_at)}
              </Text>
              {isOwn && getStatusIcon()}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

export default MessageBubble;