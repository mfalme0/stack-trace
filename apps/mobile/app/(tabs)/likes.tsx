import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Avatar } from '@stack-trace/design-system';
import { Heart, X, Star, RefreshCw, UserPlus } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@stack-trace/api-client';
import { createIdempotencyKey } from '@stack-trace/api-client';
import { useState } from 'react';

interface IncomingLike {
  id: string;
  fromUser: {
    id: string;
    displayName: string;
    age: number;
    location: { area: string };
    photos: Array<{ id: string; url: string; thumbnailUrl: string; isPrimary: boolean }>;
    interests: Array<{ id: string; name: string }>;
    intentions: { type: string };
    verificationStatus: string;
  };
  type: 'regular' | 'super';
  createdAt: string;
}

export default function LikesScreen() {
  const { colors, spacing, typography } = useTheme();
  const queryClient = useQueryClient();
  const [cursor, setCursor] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['likes', 'incoming', cursor],
    queryFn: async () => {
      const response = await api.get<{ data: IncomingLike[]; nextCursor: string | null; hasMore: boolean }>('/likes/incoming', {
        params: { cursor, limit: 20 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1000 * 60 * 2,
  });

  const likeBackMutation = useMutation({
    mutationFn: async (profileId: string) => {
      const idempotencyKey = createIdempotencyKey();
      await api.post(`/profiles/${profileId}/like`, {}, { idempotencyKey });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    },
  });

  const passMutation = useMutation({
    mutationFn: async (likeId: string) => {
      await api.delete(`/likes/incoming/${likeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
    },
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setCursor(null);
    await queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
    setIsRefreshing(false);
  };

  const likes = data?.pages.flatMap((page) => page.data) || [];

  const renderLike = ({ item }: { item: IncomingLike }) => (
    <LikeCard
      like={item}
      onLikeBack={() => likeBackMutation.mutate(item.fromUser.id)}
      onPass={() => passMutation.mutate(item.id)}
      onViewProfile={() => router.push(`/profile/${item.fromUser.id}` as any)}
      isLiking={likeBackMutation.variables === item.fromUser.id && likeBackMutation.isPending}
      isPassing={passMutation.variables === item.id && passMutation.isPending}
    />
  );

  if (isLoading && likes.length === 0) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Loading likes…</Text></View>;
  }

  if (error) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Failed to load likes</Text>
        <Button onPress={handleRefresh} style={styles.retryBtn}>
          <RefreshCw size={18} color={colors.background.primary} strokeWidth={2} />
          Try Again
        </Button>
      </View>
    );
  }

  if (likes.length === 0) {
    return (
      <View style={styles.empty}>
        <Heart size={64} color={colors.text.tertiary} strokeWidth={1.5} />
        <Text style={styles.emptyTitle}>No incoming likes yet</Text>
        <Text style={styles.emptyText}>When someone likes you, they'll appear here — for free.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Likes</Text>
        <Text style={styles.headerCount}>{likes.length} {likes.length === 1 ? 'like' : 'likes'}</Text>
      </View>

      <FlatList
        data={likes}
        renderItem={renderLike}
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
          isFetchingNextPage && <View style={styles.loadMore}><Text style={styles.loadMoreText}>Loading more…</Text></View>
        }
      />
    </View>
  );
}

interface LikeCardProps {
  like: IncomingLike;
  onLikeBack: () => void;
  onPass: () => void;
  onViewProfile: () => void;
  isLiking: boolean;
  isPassing: boolean;
}

function LikeCard({ like, onLikeBack, onPass, onViewProfile, isLiking, isPassing }: LikeCardProps) {
  const { colors, spacing, typography } = useTheme();
  const user = like.fromUser;
  const primaryPhoto = user.photos.find((p) => p.isPrimary) || user.photos[0];
  const isSuper = like.type === 'super';

  return (
    <Card variant="elevated" style={styles.card} onPress={onViewProfile}>
      <View style={styles.cardContent}>
        <View style={styles.avatarWrapper}>
          <Avatar
            source={primaryPhoto ? { uri: primaryPhoto.url } : undefined}
            name={user.displayName}
            size="xl"
            status={user.verificationStatus === 'verified' ? 'online' : undefined}
          />
          {isSuper && (
            <View style={styles.superBadge}>
              <Star size={14} color={colors.accent.primary} strokeWidth={2} />
              <Text style={styles.superText}>Super Like</Text>
            </View>
          )}
        </View>

        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { fontSize: typography['heading-md'].size, lineHeight: typography['heading-md'].lineHeight, fontWeight: typography['heading-md'].weight, color: colors.text.primary }]}>
              {user.displayName}, {user.age}
            </Text>
            <Text style={styles.location}>{user.location.area}</Text>
          </View>

          <Text style={styles.intention}>{getIntentionLabel(user.intentions.type)}</Text>

          {user.interests.length > 0 && (
            <View style={styles.interests}>
              {user.interests.slice(0, 3).map((interest) => (
                <View key={interest.id} style={styles.interestChip}>
                  <Text style={styles.interestText}>{interest.name}</Text>
                </View>
              ))}
              {user.interests.length > 3 && (
                <View style={styles.moreInterests}>
                  <Text style={styles.moreText}>+{user.interests.length - 3} more</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          variant="outline"
          size="md"
          onPress={onPass}
          loading={isPassing}
          disabled={isPassing || isLiking}
          leftIcon={<X size={18} color={colors.text.secondary} strokeWidth={2} />}
          accessibilityLabel="Pass"
        >
          Pass
        </Button>
        <Button
          variant="primary"
          size="md"
          onPress={onLikeBack}
          loading={isLiking}
          disabled={isLiking || isPassing}
          leftIcon={<Heart size={18} color={colors.background.primary} strokeWidth={2} />}
          accessibilityLabel="Like Back"
        >
          Like Back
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
  headerCount: {
    fontSize: 14,
    color: '#808080',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    width: '100%',
  },
  cardContent: {
    flexDirection: 'row',
    gap: 16,
  },
  avatarWrapper: {
    position: 'relative',
    flexShrink: 0,
  },
  superBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: colors.accent.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  superText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  info: {
    flex: 1,
    gap: 8,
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
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestChip: {
    backgroundColor: '#2A2A2A',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  interestText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  moreInterests: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  moreText: {
    fontSize: 12,
    color: '#808080',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: '#2A2A2A',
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
  loadMore: {
    padding: 16,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 13,
    color: '#808080',
  },
});