import { View, Text, StyleSheet } from 'react-native';
import { Card, Avatar, Button } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { IncomingLike, OutgoingLike } from '@stack-trace/contracts';

interface LikeCardProps {
  item: IncomingLike | OutgoingLike;
  isIncoming: boolean;
  onLikeBack?: (profileId: string, type: 'regular' | 'super') => void;
  onPass?: (profileId: string) => void;
  onProfilePress?: (profileId: string) => void;
}

export function LikeCard({
  item,
  isIncoming,
  onLikeBack,
  onPass,
  onProfilePress,
}: LikeCardProps) {
  const { theme } = useTheme();
  const profile = isIncoming ? item.actor : item.recipient;

  const handleProfilePress = () => {
    if (onProfilePress) {
      onProfilePress(isIncoming ? item.actor_user_id : item.recipient_user_id);
    }
  };

  return (
    <Card
      variant="elevated"
      padding="md"
      onPress={handleProfilePress}
      accessibilityLabel={`${profile.display_name}'s profile`}
      testID={`like-card-${isIncoming ? 'incoming' : 'outgoing'}-${isIncoming ? item.actor_user_id : item.recipient_user_id}`}
    >
      <View style={styles.header}>
        <View style={styles.profileInfo} onPress={handleProfilePress}>
          <Avatar
            source={profile.photos?.[0] ? { uri: profile.photos[0] } : undefined}
            name={profile.display_name}
            size="lg"
            accessibilityLabel={profile.display_name}
            testID={`avatar-${isIncoming ? 'incoming' : 'outgoing'}-${isIncoming ? item.actor_user_id : item.recipient_user_id}`}
          />
          <View style={styles.nameAge}>
            <Text style={styles.name}>{profile.display_name}, {profile.age}</Text>
            {profile.coarse_location_label && (
              <Text style={styles.location}>📍 {profile.coarse_location_label}</Text>
            )}
          </View>
        </View>
        {isIncoming && item.type === 'super' && (
          <View style={[styles.superBadge, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.superBadgeText}>✨ Super Like</Text>
          </View>
        )}
      </View>

      {profile.bio && <Text style={styles.bio} numberOfLines={2}>{profile.bio}</Text>}

      {isIncoming && (
        <View style={styles.actions} testID={`actions-${item.actor_user_id}`}>
          <Button
            title="Pass"
            onPress={() => onPass?.(item.actor_user_id)}
            variant="ghost"
            size="sm"
            fullWidth
            leftIcon={<Text style={{ fontSize: 16 }}>✕</Text>}
            accessibilityLabel={`Pass on ${profile.display_name}`}
            testID={`pass-btn-${item.actor_user_id}`}
          />
          <Button
            title="Like Back"
            onPress={() => onLikeBack?.(item.actor_user_id, 'regular')}
            variant="primary"
            size="sm"
            fullWidth
            leftIcon={<Text style={{ fontSize: 16 }}>♥</Text>}
            accessibilityLabel={`Like back ${profile.display_name}`}
            testID={`like-back-btn-${item.actor_user_id}`}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  nameAge: {
    gap: 2,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  location: {
    fontSize: 13,
    color: '#B0B0B0',
  },
  superBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  superBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  bio: {
    fontSize: 14,
    color: '#B0B0B0',
    lineHeight: 20,
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});