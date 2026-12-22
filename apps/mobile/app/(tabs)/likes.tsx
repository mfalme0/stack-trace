import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { SegmentedControlIOS } from 'react-native';
import { apiClient } from '@/api/client';
import { IncomingLikesList, OutgoingLikesList } from '@/features/likes';
import { useTheme } from '@/theme/ThemeProvider';

type TabType = 'incoming' | 'outgoing';

export default function LikesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = React.useState<TabType>('incoming');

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

  const handleProfilePress = (profileId: string) => {
    router.push(`/(tabs)/profile/${profileId}` as any);
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        <SegmentedControlIOS
          values={['Incoming', 'Outgoing']}
          selectedIndex={activeTab === 'incoming' ? 0 : 1}
          onChange={(e) =>
            setActiveTab(e.nativeEvent.selectedSegmentIndex === 0 ? 'incoming' : 'outgoing')
          }
          selectedTextColor={theme.colors.onPrimary}
          tintColor={theme.colors.primary}
          accessibilityLabel="Filter likes"
          testID="likes-tab-bar"
        />
      </View>

      {activeTab === 'incoming' ? (
        <IncomingLikesList
          onLikeBack={handleLikeBack}
          onPass={handlePass}
          onProfilePress={handleProfilePress}
        />
      ) : (
        <OutgoingLikesList onProfilePress={handleProfilePress} />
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
});