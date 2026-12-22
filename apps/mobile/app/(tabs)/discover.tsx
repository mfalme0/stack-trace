import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button, Card, Avatar } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { DiscoveryFeed } from '@stack-trace/contracts';

export default function DiscoverScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useQuery({
    queryKey: ['discovery'],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('cursor', pageParam);
      params.set('limit', '20');
      const response = await apiClient.get(`/discovery?${params.toString()}`);
      return response.data as DiscoveryFeed;
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    initialPageParam: undefined as string | undefined,
  });

  const profiles = data?.pages.flatMap((page) => page.profiles) || [];

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['discovery'] });
  };

  const handleLike = async (profileId: string, type: 'regular' | 'super' = 'regular') => {
    try {
      await apiClient.post(`/profiles/${profileId}/like`, {
        type,
        idempotencyKey: `${type}-${profileId}-${Date.now()}`,
      });
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
      queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  const handlePass = async (profileId: string) => {
    try {
      await apiClient.post(`/profiles/${profileId}/pass`, {
        idempotencyKey: `pass-${profileId}-${Date.now()}`,
      });
      queryClient.invalidateQueries({ queryKey: ['discovery'] });
    } catch (err) {
      console.error('Pass failed:', err);
    }
  };

  const renderProfile = ({ item }: { item: DiscoveryFeed['profiles'][0] }) => (
    <Card style={styles.profileCard} variant="elevated" padding="md">
      <View style={styles.profileHeader}>
        <View style={styles.profileInfo}>
          <Avatar
            source={item.photos?.[0] ? { uri: item.photos[0] } : undefined}
            name={item.display_name}
            size="lg"
          />
          <View style={styles.nameAge}>
            <Text style={styles.name}>{item.display_name}, {item.age}</Text>
            {item.coarse_location_label && (
              <Text style={styles.location}>📍 {item.coarse_location_label}</Text>
            )}
          </View>
        </View>
        {item.distance_band && (
          <Text style={[styles.distanceBand, { backgroundColor: theme.colors.primary }]}>
            {item.distance_band.replace('_', ' ')}
          </Text>
        )}
      </View>

      {item.bio && <Text style={styles.bio} numberOfLines={2}>{item.bio}</Text>}

      {item.relationship_intention && (
        <View style={styles.intention}>
          <Text style={styles.intentionLabel}>Looking for: </Text>
          <Text style={styles.intentionValue}>{item.relationship_intention}</Text>
        </View>
      )}

      {(item.shared_interests_count || 0) > 0 && (
        <View style={styles.sharedInterests}>
          <Text style={styles.sharedInterestsText}>
            💡 {item.shared_interests_count} shared interest{item.shared_interests_count !== 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {item.compatibility_notes && item.compatibility_notes.length > 0 && (
        <View style={styles.compatibility}>
          {item.compatibility_notes.slice(0, 2).map((note, i) => (
            <Text key={i} style={styles.compatibilityNote}>✓ {note}</Text>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Button
          title="Pass"
          onPress={() => handlePass(item.id)}
          variant="ghost"
          size="md"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>✕</Text>}
        />
        <Button
          title="Like"
          onPress={() => handleLike(item.id, 'regular')}
          variant="primary"
          size="md"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>♥</Text>}
        />
        <Button
          title={`Super Like`}
          onPress={() => handleLike(item.id, 'super')}
          variant="outline"
          size="md"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>✨</Text>}
        />
      </View>
    </Card>
  );

  if (isLoading && profiles.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Finding people near you...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load profiles</Text>
        <Button title="Retry" onPress={handleRefresh} variant="primary" />
      </View>
    );
  }

  if (profiles.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No one new right now</Text>
        <Text style={styles.emptyText}>
          Check back later or adjust your discovery preferences.
        </Text>
        <Button title="Refresh" onPress={handleRefresh} variant="primary" />
      </View>
    );
  }

  return (
    <FlatList
      data={profiles}
      renderItem={renderProfile}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={handleRefresh}
          colors={[theme.colors.primary]}
        />
      }
      ListFooterComponent={
        hasNextPage && (
          <View style={styles.footer}>
            {isFetchingNextPage && (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            )}
          </View>
        )
      }
      onEndReached={() => hasNextPage && fetchNextPage()}
      onEndReachedThreshold={0.5}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
  },
  emptyContainer: {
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
    fontSize: 15,
    color: '#B0B0B0',
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 100,
  },
  profileCard: {
    // Card handles styling
  },
  profileHeader: {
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
  distanceBand: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0A0A0A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bio: {
    fontSize: 14,
    color: '#B0B0B0',
    lineHeight: 20,
    marginBottom: 8,
  },
  intention: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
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
  sharedInterests: {
    marginBottom: 8,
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
  footer: {
    padding: 16,
    alignItems: 'center',
  },
});