import { View, Text, StyleSheet } from 'react-native';
import { Card, Avatar, Button } from '@/components';
import { Match } from '@stack-trace/contracts';
import { useTheme } from '@/hooks/useTheme';

interface MatchCardProps {
  match: Match;
  onPress: () => void;
  onUnmatch: () => void;
  onChat: () => void;
  unmatchLoading?: boolean;
  chatLoading?: boolean;
}

export function MatchCard({
  match,
  onPress,
  onUnmatch,
  onChat,
  unmatchLoading = false,
  chatLoading = false,
}: MatchCardProps) {
  const { theme } = useTheme();
  const otherUser = match.other_user;

  return (
    <Card
      style={styles.matchCard}
      variant="elevated"
      padding="md"
      onPress={onPress}
      accessibilityLabel={`${otherUser.display_name}, ${otherUser.age}`}
    >
      <View style={styles.matchContent}>
        <Avatar
          source={otherUser.photos?.[0] ? { uri: otherUser.photos[0] } : undefined}
          name={otherUser.display_name}
          size="xl"
        />
        <View style={styles.matchInfo}>
          <Text style={styles.matchName}>
            {otherUser.display_name}, {otherUser.age}
          </Text>
          {otherUser.coarse_location_label && (
            <Text style={styles.matchLocation}>📍 {otherUser.coarse_location_label}</Text>
          )}
          {otherUser.relationship_intention && (
            <Text style={styles.matchIntention}>{otherUser.relationship_intention}</Text>
          )}
          <Text style={styles.matchTime}>Matched {formatRelativeTime(match.created_at)}</Text>
        </View>
      </View>

      <View style={styles.matchActions}>
        <Button
          title="Chat"
          onPress={onChat}
          variant="primary"
          size="sm"
          fullWidth
          loading={chatLoading}
          disabled={chatLoading}
        />
        <Button
          title="Unmatch"
          onPress={onUnmatch}
          variant="danger"
          size="sm"
          fullWidth
          loading={unmatchLoading}
          disabled={unmatchLoading}
        />
      </View>
    </Card>
  );
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  matchCard: {},
  matchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
  },
  matchInfo: {
    flex: 1,
    gap: 4,
  },
  matchName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  matchLocation: {
    fontSize: 13,
    color: '#B0B0B0',
  },
  matchIntention: {
    fontSize: 13,
    color: '#BB86FC',
  },
  matchTime: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  matchActions: {
    flexDirection: 'row',
    gap: 8,
  },
});