import { View, Text, StyleSheet, Image } from 'react-native';
import { Card, Button, Avatar } from '@stack-trace/design-system';
import { DiscoveryProfile } from '@stack-trace/contracts';
import { useTheme } from '@/hooks/useTheme';

// Extended profile type with optional fields that may come from API
interface ExtendedDiscoveryProfile extends DiscoveryProfile {
  interests?: string[];
  profile_prompts?: Array<{ prompt_key: string; answer: string }>;
}

interface CandidateCardProps {
  profile: ExtendedDiscoveryProfile;
  onLike: (profileId: string, type: 'regular' | 'super') => void;
  onPass: (profileId: string) => void;
  superLikeCredits?: number;
  onSuperLikePress?: () => void;
  loading?: boolean;
}

export function CandidateCard({
  profile,
  onLike,
  onPass,
  superLikeCredits = 0,
  onSuperLikePress,
  loading = false,
}: CandidateCardProps) {
  const { colors, spacing, typography } = useTheme();

  const primaryPhoto = profile.photos?.[0];

  return (
    <Card variant="elevated" padding="md" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.profileInfo}>
          <Avatar
            source={primaryPhoto ? { uri: primaryPhoto } : undefined}
            name={profile.display_name}
            size="lg"
          />
          <View style={styles.nameAge}>
            <Text style={styles.name}>
              {profile.display_name}, {profile.age}
            </Text>
            {profile.coarse_location_label && (
              <Text style={styles.location}>📍 {profile.coarse_location_label}</Text>
            )}
          </View>
        </View>
        {profile.distance_band && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>
              {profile.distance_band.replace('_', ' ')}
            </Text>
          </View>
        )}
      </View>

      {profile.bio && (
        <Text style={styles.bio} numberOfLines={3}>
          {profile.bio}
        </Text>
      )}

      {profile.relationship_intention && (
        <View style={styles.intention}>
          <Text style={styles.intentionLabel}>Looking for: </Text>
          <Text style={styles.intentionValue}>{profile.relationship_intention}</Text>
        </View>
      )}

      {(profile.interests && profile.interests.length > 0) && (
        <View style={styles.interestsContainer}>
          <Text style={styles.sectionLabel}>Interests</Text>
          <View style={styles.interestsRow}>
            {profile.interests.slice(0, 4).map((interest, index) => (
              <View key={index} style={styles.interestChip}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
            {profile.interests.length > 4 && (
              <View style={styles.interestChipMore}>
                <Text style={styles.interestText}>
                  +{profile.interests.length - 4} more
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {(profile.profile_prompts && profile.profile_prompts.length > 0) && (
        <View style={styles.promptsContainer}>
          <Text style={styles.sectionLabel}>About</Text>
          {profile.profile_prompts.slice(0, 2).map((prompt, index) => (
            <View key={index} style={styles.promptCard}>
              <Text style={styles.promptQuestion}>{prompt.prompt_key.replace(/_/g, ' ')}</Text>
              <Text style={styles.promptAnswer} numberOfLines={2}>{prompt.answer}</Text>
            </View>
          ))}
        </View>
      )}

      {(profile.shared_interests_count && profile.shared_interests_count > 0) && (
        <View style={styles.sharedInterests}>
          <Text style={styles.sharedInterestsText}>
            💡 {profile.shared_interests_count} shared interest{profile.shared_interests_count !== 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {profile.compatibility_notes && profile.compatibility_notes.length > 0 && (
        <View style={styles.compatibility}>
          {profile.compatibility_notes.slice(0, 2).map((note, index) => (
            <Text key={index} style={styles.compatibilityNote}>✓ {note}</Text>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Button
          title="Pass"
          onPress={() => !loading && onPass(profile.id)}
          variant="ghost"
          size="md"
          fullWidth
          disabled={loading}
          accessibilityLabel={`Pass on ${profile.display_name}`}
          testID={`pass-${profile.id}`}
        >
          <Text style={{ fontSize: 18 }}>✕</Text>
        </Button>
        <Button
          title="Like"
          onPress={() => !loading && onLike(profile.id, 'regular')}
          variant="primary"
          size="md"
          fullWidth
          disabled={loading}
          accessibilityLabel={`Like ${profile.display_name}`}
          testID={`like-${profile.id}`}
        >
          <Text style={{ fontSize: 18 }}>♥</Text>
        </Button>
        <Button
          title={superLikeCredits > 0 ? `Super Like (${superLikeCredits})` : 'Super Like (0)'}
          onPress={() => !loading && superLikeCredits > 0 && onLike(profile.id, 'super')}
          variant="outline"
          size="md"
          fullWidth
          disabled={loading || superLikeCredits <= 0}
          accessibilityLabel={`Super Like ${profile.display_name}, ${superLikeCredits} credits remaining`}
          testID={`super-like-${profile.id}`}
        >
          <Text style={{ fontSize: 18 }}>✨</Text>
        </Button>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    // Card handles styling
  },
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
  distanceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#BB86FC',
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  bio: {
    fontSize: 14,
    color: '#B0B0B0',
    lineHeight: 20,
    marginBottom: 12,
  },
  intention: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  intentionLabel: {
    fontSize: 13,
    color: '#888888',
  },
  intentionValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  interestsContainer: {
    marginBottom: 12,
  },
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  interestChip: {
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(187, 134, 252, 0.3)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  interestChipMore: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  interestText: {
    fontSize: 12,
    color: '#BB86FC',
    fontWeight: '500',
  },
  promptsContainer: {
    marginBottom: 12,
    gap: 8,
  },
  promptCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
  },
  promptQuestion: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  promptAnswer: {
    fontSize: 14,
    color: '#F5F5F5',
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sharedInterests: {
    marginBottom: 12,
  },
  sharedInterestsText: {
    fontSize: 13,
    color: '#BB86FC',
  },
  compatibility: {
    gap: 4,
    marginBottom: 12,
  },
  compatibilityNote: {
    fontSize: 12,
    color: '#4CAF50',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});