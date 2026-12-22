import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Avatar } from '@stack-trace/design-system';
import { Filter, Heart, X, Star, RefreshCw, Settings, ArrowRight } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { createIdempotencyKey } from '@stack-trace/api-client';
import { useState, useCallback } from 'react';

interface Candidate {
  id: string;
  profile: {
    id: string;
    displayName: string;
    age: number;
    location: { area: string };
    photos: Array<{ id: string; url: string; thumbnailUrl: string; isPrimary: boolean }>;
    prompts: Array<{ question: string; answer: string }>;
    interests: Array<{ id: string; name: string }>;
    intentions: { type: string };
    verificationStatus: string;
  };
  compatibility: Array<{ type: string; label: string; detail?: string }>;
  distanceBand: string;
}

export default function DiscoverScreen() {
  const { colors, spacing, typography } = useTheme();
  const queryClient = useQueryClient();
  const [cursor, setCursor] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['discovery', cursor],
    queryFn: async () => {
      const response = await api.get<{ data: Candidate[]; nextCursor: string | null; hasMore: boolean }>('/discovery', {
        params: { cursor, limit: 10 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1000 * 60 * 2,
  });

  const likeMutation = useMutation({
    mutationFn: async (profileId: string) => {
      const idempotencyKey = createIdempotencyKey();
      await api.post(`/profiles/${profileId}/like`, {}, { idempotencyKey });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
      queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
    },
  });

  const passMutation = useMutation({
    mutationFn: async (profileId: string) => {
      const idempotencyKey = createIdempotencyKey();
      await api.post(`/profiles/${profileId}/pass`, {}, { idempotencyKey });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
    },
  });

  const superLikeMutation = useMutation({
    mutationFn: async (profileId: string) => {
      const idempotencyKey = createIdempotencyKey();
      await api.post('/superlikes', { profileId }, { idempotencyKey });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setCursor(null);
    await queryClient.invalidateQueries({ queryKey: ['discovery'] });
    setIsRefreshing(false);
  };

  const candidates = data?.pages.flatMap((page) => page.data) || [];

  const renderCandidate = ({ item }: { item: Candidate }) => (
    <CandidateCard
      candidate={item}
      onLike={() => likeMutation.mutate(item.profile.id)}
      onPass={() => passMutation.mutate(item.profile.id)}
      onSuperLike={() => superLikeMutation.mutate(item.profile.id)}
      onViewProfile={() => router.push(`/profile/${item.profile.id}` as any)}
      isLiking={likeMutation.variables === item.profile.id && likeMutation.isPending}
      isPassing={passMutation.variables === item.profile.id && passMutation.isPending}
      isSuperLiking={superLikeMutation.variables === item.profile.id && superLikeMutation.isPending}
    />
  );

  if (isLoading && candidates.length === 0) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Loading profiles…</Text></View>;
  }

  if (error) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Failed to load profiles</Text>
        <Button onPress={handleRefresh} style={styles.retryBtn}>
          <RefreshCw size={18} color={colors.background.primary} strokeWidth={2} />
          Try Again
        </Button>
      </View>
    );
  }

  if (candidates.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No one new right now</Text>
        <Text style={styles.emptyText}>Check back later or adjust your discovery preferences.</Text>
        <Button variant="outline" onPress={() => router.push('/settings/discovery' as any)} style={styles.emptyBtn}>
          <Settings size={18} color={colors.accent.primary} strokeWidth={2} />
          Adjust Preferences
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover</Text>
        <Button variant="ghost" size="sm" leftIcon={<Filter size={20} color={colors.text.secondary} strokeWidth={2} />} onPress={() => router.push('/settings/discovery' as any)} accessibilityLabel="Filters">
          Filters
        </Button>
      </View>

      <FlatList
        data={candidates}
        renderItem={renderCandidate}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.accent.primary]}
            progressBackgroundColor={colors.surface.primary}
          />
        }
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage && (
            <View style={styles.loadMore}>
              <Text style={styles.loadMoreText}>Loading more…</Text>
            </View>
          )
        }
      />
    </View>
  );
}

interface CandidateCardProps {
  candidate: Candidate;
  onLike: () => void;
  onPass: () => void;
  onSuperLike: () => void;
  onViewProfile: () => void;
  isLiking: boolean;
  isPassing: boolean;
  isSuperLiking: boolean;
}

function CandidateCard({
  candidate,
  onLike,
  onPass,
  onSuperLike,
  onViewProfile,
  isLiking,
  isPassing,
  isSuperLiking,
}: CandidateCardProps) {
  const { colors, spacing, typography } = useTheme();
  const profile = candidate.profile;
  const primaryPhoto = profile.photos.find((p) => p.isPrimary) || profile.photos[0];

  return (
    <Card variant="elevated" style={styles.card} onPress={onViewProfile}>
      <View style={styles.photoContainer}>
        {primaryPhoto && (
          <Image source={{ uri: primaryPhoto.url }} style={styles.photo} resizeMode="cover" />
        )}
        <View style={styles.photoOverlay}>
          <Button
            variant="ghost"
            size="sm"
            onPress={onViewProfile}
            leftIcon={<ArrowRight size={16} color={colors.background.primary} strokeWidth={2} />}
            style={styles.viewProfileBtn}
          >
            View Profile
          </Button>
        </View>
        {profile.verificationStatus === 'verified' && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedText}>✓ Verified</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { fontSize: typography['heading-md'].size, lineHeight: typography['heading-md'].lineHeight, fontWeight: typography['heading-md'].weight, color: colors.text.primary }]}>
            {profile.displayName}, {profile.age}
          </Text>
          <Text style={styles.location}>{profile.location.area}</Text>
        </View>

        <Text style={styles.intention}>{getIntentionLabel(profile.intentions.type)}</Text>

        {candidate.compatibility.length > 0 && (
          <View style={styles.compatibility}>
            {candidate.compatibility.slice(0, 2).map((signal, i) => (
              <View key={i} style={styles.signal}>
                <Text style={styles.signalText}>{signal.label}</Text>
              </View>
            ))}
          </View>
        )}

        {profile.prompts.length > 0 && (
          <View style={styles.prompt}>
            <Text style={styles.promptQuestion}>"{profile.prompts[0].question}"</Text>
            <Text style={styles.promptAnswer}>{profile.prompts[0].answer}</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <Button
          variant="outline"
          size="lg"
          onPress={onPass}
          loading={isPassing}
          disabled={isPassing || isLiking || isSuperLiking}
          leftIcon={<X size={20} color={colors.text.secondary} strokeWidth={2} />}
          accessibilityLabel="Pass"
        >
          Pass
        </Button>
        <Button
          variant="primary"
          size="lg"
          onPress={onLike}
          loading={isLiking}
          disabled={isLiking || isPassing || isSuperLiking}
          leftIcon={<Heart size={20} color={colors.background.primary} strokeWidth={2} />}
          accessibilityLabel="Like"
        >
          Like
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onPress={onSuperLike}
          loading={isSuperLiking}
          disabled={isSuperLiking || isLiking || isPassing}
          leftIcon={<Star size={20} color={colors.accent.primary} strokeWidth={2} />}
          accessibilityLabel="Super Like"
        >
          Super Like
        </Button>
      </View>
    </Card>
  );
}

function getIntentionLabel(type: string): string {
  const labels: Record<string, string> = {
    long_term: 'Long-term relationship',
    short_term: 'Short-term dating',
    casual: 'Casual connection',
    friendship: 'Friendship first',
    exploring: 'Still exploring',
  };
  return labels[type] || type;
}

import { Image } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F5F5',
  },
  list: {
    padding: 16,
    gap: 16,
  },
  card: {
    width: '100%',
  },
  photoContainer: {
    position: 'relative',
    height: 400,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  viewProfileBtn: {},
  verifiedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#00E676',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  info: {
    gap: 12,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  name: {},
  location: {
    fontSize: 13,
    color: '#808080',
  },
  intention: {
    fontSize: 13,
    color: '#BB86FC',
    fontWeight: '500',
  },
  compatibility: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  signal: {
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  signalText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#BB86FC',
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
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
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
    textAlign: 'center',
  },
  retryBtn: {},
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  emptyText: {
    fontSize: 14,
    color: '#808080',
    textAlign: 'center',
  },
  emptyBtn: {},
  loadMore: {
    padding: 16,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 13,
    color: '#808080',
  },
});