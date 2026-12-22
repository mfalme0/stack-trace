import { View, Text, StyleSheet, FlatList, RefreshControl, SegmentedControlIOS } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button, Card, Avatar } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { IncomingLikes, OutgoingLikes } from '@stack-trace/contracts';
import { useState } from 'react';

type TabType = 'incoming' | 'outgoing';

export default function LikesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('incoming');

  const { data: incomingData, isLoading: incomingLoading, isError: incomingError } = useQuery({
    queryKey: ['likes', 'incoming'],
    queryFn: async () => {
      const response = await apiClient.get('/likes/incoming?limit=50');
      return response.data as IncomingLikes;
    },
    enabled: activeTab === 'incoming',
  });

  const { data: outgoingData, isLoading: outgoingLoading, isError: outgoingError } = useQuery({
    queryKey: ['likes', 'outgoing'],
    queryFn: async () => {
      const response = await apiClient.get('/likes/outgoing?limit=50');
      return response.data as OutgoingLikes;
    },
    enabled: activeTab === 'outgoing',
  });

  const likes = activeTab === 'incoming' ? incomingData?.likes || [] : outgoingData?.likes || [];
  const isLoading = activeTab === 'incoming' ? incomingLoading : outgoingLoading;
  const isError = activeTab === 'incoming' ? incomingError : outgoingError;

  const handleLikeBack = async (profileId: string, type: 'regular' | 'super' = 'regular') => {
    try {
      await apiClient.post(`/profiles/${profileId}/like`, {
        type,
        idempotencyKey: `${type}-${profileId}-${Date.now()}`,
      });
      queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
      queryClient.invalidateQueries({ queryKey: ['likes', 'outgoing'] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    } catch (err) {
      console.error('Like back failed:', err);
    }
  };

  const handlePass = async (profileId: string) => {
    try {
      await apiClient.post(`/profiles/${profileId}/pass`, {
        idempotencyKey: `pass-${profileId}-${Date.now()}`,
      });
      queryClient.invalidateQueries({ queryKey: ['likes', 'incoming'] });
    } catch (err) {
      console.error('Pass failed:', err);
    }
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['likes', activeTab] });
  };

  const renderLike = ({ item }: { item: IncomingLikes['likes'][0] | OutgoingLikes['likes'][0] }) => {
    const profile = 'actor' in item ? item.actor : item.recipient;
    const isIncoming = activeTab === 'incoming';

    return (
      <Card style={styles.likeCard} variant="elevated" padding="md">
        <View style={styles.likeHeader}>
          <View style={styles.profileInfo}>
            <Avatar
              source={profile.photos?.[0] ? { uri: profile.photos[0] } : undefined}
              name={profile.display_name}
              size="lg"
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
          <View style={styles.actions}>
            <Button
              title="Pass"
              onPress={() => handlePass(item.actor_user_id)}
              variant="ghost"
              size="sm"
              fullWidth
              leftIcon={<Text style={{ fontSize: 16 }}>✕</Text>}
            />
            <Button
              title="Like Back"
              onPress={() => handleLikeBack(item.actor_user_id, 'regular')}
              variant="primary"
              size="sm"
              fullWidth
              leftIcon={<Text style={{ fontSize: 16 }}>♥</Text>}
            />
          </View>
        )}
      </Card>
    );
  };

  if (isLoading && likes.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading likes...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load likes</Text>
        <Button title="Retry" onPress={handleRefresh} variant="primary" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        <SegmentedControlIOS
          values={['Incoming', 'Outgoing']}
          selectedIndex={activeTab === 'incoming' ? 0 : 1}
          onChange={(e) => setActiveTab(e.nativeEvent.selectedSegmentIndex === 0 ? 'incoming' : 'outgoing')}
          selectedTextColor={theme.colors.onPrimary}
          tintColor={theme.colors.primary}
        />
      </View>

      {likes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            {activeTab === 'incoming' ? 'No incoming likes yet' : "You haven't liked anyone yet"}
          </Text>
          <Text style={styles.emptyText}>
            {activeTab === 'incoming'
              ? 'When someone likes you, they\'ll appear here for free!'
              : 'Start discovering people and like their profiles.'}
          </Text>
          {activeTab === 'outgoing' && (
            <Button title="Go Discover" onPress={() => router.push('/(tabs)/discover' as any)} variant="primary" />
          )}
        </View>
      ) : (
        <FlatList
          data={likes}
          renderItem={renderLike}
          keyExtractor={(item) => 'actor_user_id' in item ? item.actor_user_id : item.recipient_user_id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={handleRefresh}
              colors={[theme.colors.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  tabBar: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    textAlign: 'center',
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
  likeCard: {
    // Card handles styling
  },
  likeHeader: {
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