import { View, Text, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Avatar } from '@stack-trace/design-system';
import { Heart, X, Star, MessageSquare, ArrowLeft, MapPin, Briefcase, GraduationCap, Shield, CheckCircle2 } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@stack-trace/api-client';
import { createIdempotencyKey } from '@stack-trace/api-client';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

interface Profile {
  id: string;
  displayName: string;
  age: number;
  location: { area: string };
  photos: Array<{ id: string; url: string; thumbnailUrl: string; isPrimary: boolean }>;
  bio: string;
  occupation: string;
  education: string;
  prompts: Array<{ question: string; answer: string }>;
  interests: Array<{ id: string; name: string }>;
  intentions: { type: string; description?: string };
  values: Array<{ id: string; name: string }>;
  communicationPreferences: {
    preferredStyle: string;
    responseTimeExpectation: string;
    voiceNotes: boolean;
    videoCalls: boolean;
    readReceipts: boolean;
    typingIndicators: boolean;
  };
  verificationStatus: string;
  compatibility: Array<{ type: string; label: string; detail?: string }>;
  distanceBand: string;
}

export default function ProfileDetailScreen() {
  const { colors, spacing, typography } = useTheme();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'profile' | 'photos'>('profile');

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      const response = await api.get<Profile>(`/profiles/${userId}`);
      return response.data;
    },
    enabled: !!userId,
  });

  const likeMutation = useMutation({
    mutationFn: async (type: 'regular' | 'super') => {
      const idempotencyKey = createIdempotencyKey();
      if (type === 'super') {
        await api.post('/superlikes', { profileId: userId }, { idempotencyKey });
      } else {
        await api.post(`/profiles/${userId}/like`, {}, { idempotencyKey });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
    },
  });

  const passMutation = useMutation({
    mutationFn: async () => {
      const idempotencyKey = createIdempotencyKey();
      await api.post(`/profiles/${userId}/pass`, {}, { idempotencyKey });
    },
    onSuccess: () => {
      router.back();
    },
  });

  const blockMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/users/${userId}/block`, {});
    },
    onSuccess: () => {
      router.back();
    },
  });

  const reportMutation = useMutation({
    mutationFn: async (reason: string) => {
      await api.post('/reports', { reportedUserId: userId, reason });
    },
    onSuccess: () => {
      Alert.alert('Reported', 'Thank you for reporting. Our team will review.');
    },
  });

  if (isLoading) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Loading profile…</Text></View>;
  }

  if (error || !profile) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Unable to load profile</Text>
        <Button onPress={() => router.back()}>Go Back</Button>
      </View>
    );
  }

  const primaryPhoto = profile.photos.find((p) => p.isPrimary) || profile.photos[0];

  const getIntentionLabel = (type: string) => {
    const labels: Record<string, string> = {
      long_term: 'Long-term relationship',
      short_term: 'Short-term dating',
      casual: 'Casual connection',
      friendship: 'Friendship first',
      exploring: 'Still exploring',
    };
    return labels[type] || type;
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} onPress={() => router.back()} accessibilityLabel="Back" />
      </View>

      <View style={styles.photoSection}>
        {primaryPhoto && (
          <Image source={{ uri: primaryPhoto.url }} style={styles.mainPhoto} resizeMode="cover" />
        )}
        <View style={styles.photoGradient} />
        <View style={styles.photoInfo}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { fontSize: typography['display-sm'].size, lineHeight: typography['display-sm'].lineHeight, fontWeight: typography['display-sm'].weight, color: colors.text.inverse }]}>
              {profile.displayName}, {profile.age}
            </Text>
            {profile.verificationStatus === 'verified' && (
              <View style={styles.verifiedBadge}>
                <CheckCircle2 size={14} color={colors.semantic.success.primary} strokeWidth={2} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>
          <Text style={styles.location}>
            <MapPin size={14} color={colors.text.inverse} strokeWidth={2} />
            {profile.location.area} · {profile.distanceBand}
          </Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <Button
          variant={activeTab === 'profile' ? 'primary' : 'ghost'}
          size="sm"
          onPress={() => setActiveTab('profile')}
        >
          Profile
        </Button>
        <Button
          variant={activeTab === 'photos' ? 'primary' : 'ghost'}
          size="sm"
          onPress={() => setActiveTab('photos')}
        >
          Photos ({profile.photos.length})
        </Button>
      </View>

      {activeTab === 'profile' && (
        <View style={styles.content}>
          <Card variant="outlined" style={styles.card}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bio}>{profile.bio || 'No bio yet'}</Text>
          </Card>

          <Card variant="outlined" style={styles.card}>
            <Text style={styles.sectionTitle}>Basics</Text>
            <View style={styles.details}>
              {profile.occupation && <Text style={styles.detail}><Briefcase size={16} color={colors.text.tertiary} strokeWidth={2} /> {profile.occupation}</Text>}
              {profile.education && <Text style={styles.detail}><GraduationCap size={16} color={colors.text.tertiary} strokeWidth={2} /> {profile.education}</Text>}
            </View>
          </Card>

          <Card variant="outlined" style={styles.card}>
            <Text style={styles.sectionTitle}>Looking For</Text>
            <Text style={styles.intention}>{getIntentionLabel(profile.intentions.type)}</Text>
            {profile.intentions.description && <Text style={styles.intentionDesc}>{profile.intentions.description}</Text>}
          </Card>

          {profile.compatibility.length > 0 && (
            <Card variant="outlined" style={styles.card}>
              <Text style={styles.sectionTitle}>You Both</Text>
              <View style={styles.compatibility}>
                {profile.compatibility.map((signal, i) => (
                  <View key={i} style={styles.signal}>
                    <Text style={styles.signalText}>{signal.label}</Text>
                    {signal.detail && <Text style={styles.signalDetail}>{signal.detail}</Text>}
                  </View>
                ))}
              </View>
            </Card>
          )}

          {profile.prompts.length > 0 && (
            <Card variant="outlined" style={styles.card}>
              <Text style={styles.sectionTitle}>Prompts</Text>
              <View style={styles.prompts}>
                {profile.prompts.map((prompt, i) => (
                  <View key={i} style={styles.prompt}>
                    <Text style={styles.promptQuestion}>"{prompt.question}"</Text>
                    <Text style={styles.promptAnswer}>{prompt.answer}</Text>
                  </View>
                ))}
              </View>
            </Card>
          )}

          <Card variant="outlined" style={styles.card}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <View style={styles.tags}>
              {profile.interests.map((interest) => (
                <View key={interest.id} style={styles.tag}>
                  <Text style={styles.tagText}>{interest.name}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Card variant="outlined" style={styles.card}>
            <Text style={styles.sectionTitle}>Values</Text>
            <View style={styles.tags}>
              {profile.values.map((value) => (
                <View key={value.id} style={styles.tag}>
                  <Text style={styles.tagText}>{value.name}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Card variant="outlined" style={styles.card}>
            <Text style={styles.sectionTitle}>Communication Style</Text>
            <View style={styles.commStyles}>
              <View style={styles.commItem}>
                <Text style={styles.commLabel}>Preferred Style</Text>
                <Text style={styles.commValue}>{profile.communicationPreferences.preferredStyle}</Text>
              </View>
              <View style={styles.commItem}>
                <Text style={styles.commLabel}>Response Time</Text>
                <Text style={styles.commValue}>{profile.communicationPreferences.responseTimeExpectation.replace('_', ' ')}</Text>
              </View>
              <View style={styles.commItem}>
                <Text style={styles.commLabel}>Voice Notes</Text>
                <Text style={styles.commValue}>{profile.communicationPreferences.voiceNotes ? 'Enabled' : 'Disabled'}</Text>
              </View>
              <View style={styles.commItem}>
                <Text style={styles.commLabel}>Video Calls</Text>
                <Text style={styles.commValue}>{profile.communicationPreferences.videoCalls ? 'Enabled' : 'Disabled'}</Text>
              </View>
            </View>
          </Card>
        </View>
      )}

      {activeTab === 'photos' && (
        <View style={styles.photosGrid}>
          {profile.photos.map((photo) => (
            <View key={photo.id} style={styles.photoItem}>
              <Image source={{ uri: photo.url }} style={styles.photoThumb} resizeMode="cover" />
              {photo.isPrimary && (
                <View style={styles.primaryBadge}>
                  <Text style={styles.primaryBadgeText}>Primary</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Button
          variant="outline"
          size="lg"
          onPress={() => passMutation.mutate()}
          leftIcon={<X size={20} color={colors.text.secondary} strokeWidth={2} />}
        >
          Pass
        </Button>
        <Button
          variant="primary"
          size="lg"
          onPress={() => likeMutation.mutate('regular')}
          leftIcon={<Heart size={20} color={colors.background.primary} strokeWidth={2} />}
        >
          Like
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onPress={() => likeMutation.mutate('super')}
          leftIcon={<Star size={20} color={colors.accent.primary} strokeWidth={2} />}
        >
          Super Like
        </Button>
      </View>

      <View style={styles.safety}>
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          onPress={() => {
            Alert.alert('Report', 'Select a reason', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Impersonation', onPress: () => reportMutation.mutate('impersonation') },
              { text: 'Harassment', onPress: () => reportMutation.mutate('harassment') },
              { text: 'Scam/Fraud', onPress: () => reportMutation.mutate('scam_fraud') },
              { text: 'Inappropriate Content', onPress: () => reportMutation.mutate('sexual_misconduct') },
              { text: 'Spam', onPress: () => reportMutation.mutate('spam') },
              { text: 'Other', onPress: () => reportMutation.mutate('other') },
            ]);
          }}
          leftIcon={<Shield size={18} color={colors.semantic.danger.primary} strokeWidth={2} />}
        >
          Report or Block
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  photoSection: {
    position: 'relative',
    height: 350,
  },
  mainPhoto: {
    width: '100%',
    height: '100%',
  },
  photoGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: 'rgba(0,0,0,0)',
  },
  photoInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  name: {},
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#00E676',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  card: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
    marginBottom: 12,
  },
  bio: {
    fontSize: 15,
    lineHeight: 23,
    color: '#B0B0B0',
  },
  details: {
    gap: 8,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    color: '#B0B0B0',
  },
  intention: {
    fontSize: 15,
    fontWeight: '500',
    color: '#BB86FC',
  },
  intentionDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: '#808080',
    marginTop: 4,
  },
  compatibility: {
    gap: 8,
  },
  signal: {
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    borderRadius: 12,
    padding: 12,
  },
  signalText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#BB86FC',
  },
  signalDetail: {
    fontSize: 12,
    lineHeight: 18,
    color: '#808080',
    marginTop: 4,
  },
  prompts: {
    gap: 12,
  },
  prompt: {
    backgroundColor: '#141414',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  promptQuestion: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#B0B0B0',
  },
  promptAnswer: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F5F5F5',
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
    flexWrap: 'wrap',
    gap: 16,
  },
  commItem: {
    flex: 1,
    minWidth: 140,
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
  photosGrid: {
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  photoItem: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  primaryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#BB86FC',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  primaryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0A0A0A',
    borderTopWidth: 1,
    borderColor: '#2A2A2A',
  },
  safety: {
    padding: 16,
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
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#FF5252',
  },
});