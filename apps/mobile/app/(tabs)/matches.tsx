import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Avatar } from '@stack-trace/design-system';
import { Users, MessageSquare, X, RefreshCw, MoreVertical } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@stack-trace/api-client';
import { useState } from 'react';

interface Match {
  id: string;
  user: {
    id: string;
    displayName: string;
    age: number;
    location: { area: string };
    photos: Array<{ id: string; url: string; thumbnailUrl: string; isPrimary: boolean }>;
    verificationStatus: string;
  };
  lastMessageAt?: string;
  unreadCount: number;
  createdAt: string;
}

export default function MatchesScreen() {
  const { colors, spacing, typography } = useTheme();
  const queryClient = useQueryClient();
  const [cursor, setCursor] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);

  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['matches', cursor],
    queryFn: async () => {
      const response = await api.get<{ data: Match[]; nextCursor: string | null; hasMore: boolean }>('/matches', {
        params: { cursor, limit: 20 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1000 * 60 * 2,
  });

  const unmatchMutation = useMutation({
    mutationFn: async (matchId: string) => {
      await api.delete(`/matches/${matchId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setCursor(null);
    await queryClient.invalidateQueries({ queryKey: ['matches'] });
    setIsRefreshing(false);
  };

  const matches = data?.pages.flatMap((page) => page.data) || [];

  const renderMatch = ({ item }: { item: Match }) => (
    <MatchCard
      match={item}
      isExpanded={expandedMatchId === item.id}
      onToggleExpand={() => setExpandedMatchId(expandedMatchId === item.id ? null : item.id)}
      onChat={() => router.push(`/conversation/${item.id}` as any)}
      onUnmatch={() => {
        Alert.alert('Unmatch', 'Are you sure you want to unmatch? This cannot be undone.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Unmatch', style: 'destructive', onPress: () => unmatchMutation.mutate(item.id) },
        ]);
      }}
      onViewProfile={() => router.push(`/profile/${item.user.id}` as any)}
    />
  );

  if (isLoading && matches.length === 0) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Loading matches…</Text></View>;
  }

  if (error) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Failed to load matches</Text>
        <Button onPress={handleRefresh} style={styles.retryBtn}>
          <RefreshCw size={18} color={colors.background.primary} strokeWidth={2} />
          Try Again
        </Button>
      </View>
    );
  }

  if (matches.length === 0) {
    return (
      <View style={styles.empty}>
        <Users size={64} color={colors.text.tertiary} strokeWidth={1.5} />
        <Text style={styles.emptyTitle}>No matches yet</Text>
        <Text style={styles.emptyText}>When you mutually like someone, you'll match and can start chatting.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matches</Text>
        <Text style={styles.headerCount}>{matches.length} {matches.length === 1 ? 'match' : 'matches'}</Text>
      </View>

      <FlatList
        data={matches}
        renderItem={renderMatch}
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

interface MatchCardProps {
  match: Match;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onChat: () => void;
  onUnmatch: () => void;
  onViewProfile: () => void;
}

function MatchCard({ match, isExpanded, onToggleExpand, onChat, onUnmatch, onViewProfile }: MatchCardProps) {
  const { colors, spacing, typography } = useTheme();
  const user = match.user;
  const primaryPhoto = user.photos.find((p) => p.isPrimary) || user.photos[0];

  return (
    <Card variant="elevated" style={styles.card}>
      <View style={styles.mainRow}>
        <View style={styles.avatarWrapper}>
          <Avatar
            source={primaryPhoto ? { uri: primaryPhoto.url } : undefined}
            name={user.displayName}
            size="lg"
            status={user.verificationStatus === 'verified' ? 'online' : undefined}
            onPress={onViewProfile}
          />
        </View>

        <View style={styles.info}>
          <Text style={[styles.name, { fontSize: typography['heading-md'].size, lineHeight: typography['heading-md'].lineHeight, fontWeight: typography['heading-md'].weight, color: colors.text.primary }]}>
            {user.displayName}, {user.age}
          </Text>
          <Text style={styles.location}>{user.location.area}</Text>

          {match.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{match.unreadCount}</Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          <Button
            variant="primary"
            size="md"
            onPress={onChat}
            leftIcon={<MessageSquare size={18} color={colors.background.primary} strokeWidth={2} />}
            style={styles.chatBtn}
          >
            Chat
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onPress={onToggleExpand}
            leftIcon={<MoreVertical size={18} color={colors.text.secondary} strokeWidth={2} />}
          />
        </View>
      </View>

      {isExpanded && (
        <View style={styles.expanded}>
          <View style={styles.divider} />
          <View style={styles.expandedActions}>
            <Button
              variant="outline"
              size="sm"
              fullWidth
              onPress={onViewProfile}
              leftIcon={<Users size={16} color={colors.accent.primary} strokeWidth={2} />}
            >
              View Profile
            </Button>
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              onPress={onUnmatch}
              leftIcon={<X size={16} color={colors.semantic.danger.primary} strokeWidth={2} />}
            >
              Unmatch
            </Button>
          </View>
        </View>
      )}
    </Card>
  );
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
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarWrapper: {
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {},
  location: {
    fontSize: 13,
    color: '#808080',
  },
  unreadBadge: {
    backgroundColor: '#BB86FC',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatBtn: {
    flex: 1,
  },
  expanded: {
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#2A2A2A',
    marginHorizontal: -16,
    marginBottom: 8,
  },
  expandedActions: {
    gap: 8,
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