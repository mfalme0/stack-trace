import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { ArrowLeft, Eye, Edit3, CheckCircle2, XCircle, ArrowRight } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { api } from '@/api/client';
import { useState } from 'react';

export default function PreviewScreen() {
  const { colors, spacing, typography } = useTheme();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // In a real app, fetch from API
  const mockProfile = {
    displayName: 'Alex',
    age: 28,
    location: 'Nairobi, Kenya',
    photos: ['https://picsum.photos/seed/alex1/400/400.jpg', 'https://picsum.photos/seed/alex2/400/400.jpg'],
    bio: 'Software engineer who loves hiking, photography, and good coffee. Looking for someone to explore the city with.',
    occupation: 'Software Engineer',
    education: 'University of Nairobi',
    intentions: { type: 'long_term', description: 'Looking for a meaningful connection' },
    interests: ['Technology', 'Photography', 'Hiking', 'Coffee'],
    values: ['Authenticity', 'Growth', 'Kindness', 'Curiosity'],
    communicationPreferences: {
      preferredStyle: 'thoughtful',
      responseTimeExpectation: 'within_hours',
      voiceNotes: true,
      videoCalls: true,
      readReceipts: true,
      typingIndicators: true,
    },
    verificationStatus: 'verified',
  };

  useEffect(() => {
    setProfile(mockProfile);
    setIsLoading(false);
  }, []);

  const handlePublish = async () => {
    try {
      await api.post('/me/profile/publish', {});
      router.replace('/(tabs)/profile' as any);
    } catch (err) {
      console.error('Failed to publish:', err);
    }
  };

  const getIntentionsLabel = (type: string) => {
    const labels: Record<string, string> = {
      long_term: 'Long-term relationship',
      short_term: 'Short-term dating',
      casual: 'Casual connection',
      friendship: 'Friendship first',
      exploring: 'Still exploring',
    };
    return labels[type] || type;
  };

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading preview…</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} accessibilityLabel="Back" onPress={() => router.back()}>
            Back
          </Button>
        </View>

        <View style={styles.progress}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '83.33%' }]} />
          </View>
          <Text style={styles.progressText}>Step 10 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Preview Your Profile
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            This is how others will see you. Make sure everything looks right.
          </Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Image source={{ uri: profile.photos[0] }} style={styles.avatarImage} resizeMode="cover" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.displayName}, {profile.age}</Text>
              <Text style={styles.profileLocation}>{profile.location}</Text>
              <View style={styles.verificationBadge}>
                <CheckCircle2 size={14} color={colors.semantic.success.primary} strokeWidth={2} />
                <Text style={styles.verificationText}>Verified</Text>
              </View>
            </View>
          </View>

          <View style={styles.profileSection}>
            <Text style={styles.sectionLabel}>About</Text>
            <Text style={styles.profileBio}>{profile.bio}</Text>
          </View>

          <View style={styles.profileSection}>
            <Text style={styles.sectionLabel}>Basics</Text>
            <View style={styles.details}>
              <Text style={styles.detail}>{profile.occupation}</Text>
              <Text style={styles.detail}>{profile.education}</Text>
            </View>
          </View>

          <View style={styles.profileSection}>
            <Text style={styles.sectionLabel}>Looking For</Text>
            <Text style={styles.detail}>{getIntentionsLabel(profile.intentions.type)}</Text>
            {profile.intentions.description && (
              <Text style={styles.detailDesc}>{profile.intentions.description}</Text>
            )}
          </View>

          <View style={styles.profileSection}>
            <Text style={styles.sectionLabel}>Interests</Text>
            <View style={styles.tags}>
              {profile.interests.map((interest: string) => (
                <View key={interest} style={styles.tag}>
                  <Text style={styles.tagText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.profileSection}>
            <Text style={styles.sectionLabel}>Values</Text>
            <View style={styles.tags}>
              {profile.values.map((value: string) => (
                <View key={value} style={styles.tag}>
                  <Text style={styles.tagText}>{value}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.profileSection}>
            <Text style={styles.sectionLabel}>Communication Style</Text>
            <View style={styles.commStyles}>
              <View style={styles.commItem}>
                <Text style={styles.commLabel}>Style</Text>
                <Text style={styles.commValue}>{profile.communicationPreferences.preferredStyle}</Text>
              </View>
              <View style={styles.commItem}>
                <Text style={styles.commLabel}>Response Time</Text>
                <Text style={styles.commValue}>{profile.communicationPreferences.responseTimeExpectation.replace('_', ' ')}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            variant="outline"
            size="md"
            fullWidth
            leftIcon={<Edit3 size={18} color={colors.accent.primary} strokeWidth={2} />}
            onPress={() => router.push('/(onboarding)/basic-profile' as any)}
          >
            Edit Profile
          </Button>
          <Button
            size="lg"
            fullWidth
            leftIcon={<CheckCircle2 size={20} color={colors.background.primary} strokeWidth={2} />}
            onPress={handlePublish}
          >
            Publish Profile
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 24,
  },
  header: {
    marginTop: 10,
  },
  progress: {
    gap: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#2A2A2A',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#BB86FC',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#808080',
    textAlign: 'center',
  },
  titleSection: {
    marginTop: 20,
  },
  title: {},
  subtitle: {},
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  profileCard: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 20,
    padding: 20,
    gap: 20,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 16,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F5F5F5',
  },
  profileLocation: {
    fontSize: 14,
    color: '#B0B0B0',
    marginTop: 2,
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  verificationText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#00E676',
  },
  profileSection: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#808080',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  profileBio: {
    fontSize: 15,
    lineHeight: 23,
    color: '#F5F5F5',
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  detail: {
    fontSize: 14,
    color: '#B0B0B0',
  },
  detailDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: '#808080',
    marginTop: 4,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#2A2A2A',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  commStyles: {
    flexDirection: 'row',
    gap: 16,
  },
  commItem: {
    flex: 1,
  },
  commLabel: {
    fontSize: 12,
    color: '#808080',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  commValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F5F5F5',
    marginTop: 2,
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
});