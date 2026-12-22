import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { Conversation } from '@stack-trace/contracts';
import { Avatar } from '@/components';
import { useTheme } from '@/hooks/useTheme';

interface ConversationHeaderProps {
  conversation: Conversation;
  onPress?: () => void;
  onBackPress?: () => void;
  showBackButton?: boolean;
}

export function ConversationHeader({
  conversation,
  onPress,
  onBackPress,
  showBackButton = true,
}: ConversationHeaderProps) {
  const { colors, spacing, typography } = useTheme();

  const otherUser = conversation.other_user;

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.headerRow}>
        {showBackButton && (
          <Pressable
            onPress={onBackPress}
            style={styles.backButton}
            accessibilityLabel="Go back"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </Pressable>
        )}
        <Pressable
          onPress={onPress}
          style={[
            styles.userInfo,
            { flex: showBackButton ? 1 : undefined },
          ]}
          accessibilityLabel={`${otherUser.display_name}'s profile`}
          accessibilityRole="button"
        >
          <Avatar
            source={otherUser.avatar_url ? { uri: otherUser.avatar_url } : undefined}
            name={otherUser.display_name}
            size="md"
            style={styles.headerAvatar}
          />
          <View style={styles.userDetails}>
            <Text
              style={[
                styles.userName,
                { color: colors.text.primary, fontSize: typography['body-md'].size },
              ]}
              numberOfLines={1}
            >
              {otherUser.display_name}
            </Text>
            <Text
              style={[
                styles.userStatus,
                { color: colors.text.tertiary, fontSize: typography['caption'].size },
              ]}
            >
              {otherUser.is_online ? 'Online' : 'Offline'}
            </Text>
          </View>
        </Pressable>
        <View style={styles.spacer} />
      </View>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
  },
  backButtonText: {
    fontSize: 24,
    color: '#F5F5F5',
    lineHeight: 28,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  headerAvatar: {
    flexShrink: 0,
  },
  userDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  userName: {
    fontWeight: '600',
  },
  userStatus: {},
  spacer: {
    width: 36,
  },
  divider: {
    height: 1,
    backgroundColor: '#2A2A2A',
    marginTop: 8,
  },
});

export default ConversationHeader;