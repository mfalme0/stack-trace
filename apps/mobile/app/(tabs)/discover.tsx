import { View, Text, StyleSheet } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { apiClient } from '@/api/client';
import { Button } from '@stack-trace/design-system';
import { 
  FadeIn, 
  SlideIn, 
  StaggeredList, 
  PressableScale 
} from '@stack-trace/design-system/motion';
import { SlidersHorizontal } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { VerifiedGuard } from '@/components/VerifiedGuard';
import { DiscoveryFeed, FiltersSheet } from '@/features/discovery';
import { useRouter } from 'expo-router';

export default function DiscoverScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors, spacing, typography } = useTheme();
  const [showFilters, setShowFilters] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Fetch super like credits from wallet
  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet');
      return response.data as { superLikeCredits: number };
    },
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const superLikeCredits = wallet?.superLikeCredits ?? 0;

  const handleSuperLikeUsed = () => {
    queryClient.invalidateQueries({ queryKey: ['wallet'] });
  };

  const handleFilterClose = () => {
    setShowFilters(false);
    // Refresh discovery feed after filter changes
    queryClient.invalidateQueries({ queryKey: ['discovery'] });
  };

  const handleScroll = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    const currentY = event.nativeEvent.contentOffset.y;
    const direction = currentY > lastScrollY ? 'down' : 'up';
    const threshold = 50;

    if (currentY > threshold && direction === 'down' && headerVisible) {
      setHeaderVisible(false);
    } else if (direction === 'up' && !headerVisible) {
      setHeaderVisible(true);
    }
    setLastScrollY(currentY);
  };

  return (
    <VerifiedGuard>
      <View style={styles.container}>
        {/* Animated Header */}
        <FadeIn delay={100} duration={300}>
          <SlideIn direction="down" delay={100} duration={300} distance={10}>
            <AnimatedHeader 
              visible={headerVisible}
              onFilterPress={() => setShowFilters(true)}
              colors={colors}
            />
          </SlideIn>
        </FadeIn>

        {/* Discovery Feed with staggered entrance */}
        <StaggeredList
          direction="up"
          baseDelay={200}
          staggerDelay={80}
          itemDuration={400}
        >
          <DiscoveryFeed
            superLikeCredits={superLikeCredits}
            onSuperLikePress={handleSuperLikeUsed}
            onFilterChange={() => queryClient.invalidateQueries({ queryKey: ['discovery'] })}
          />
        </StaggeredList>

        {/* Filters Sheet */}
        {showFilters && (
          <FiltersSheet
            onClose={handleFilterClose}
            onApply={() => {
              setShowFilters(false);
              queryClient.invalidateQueries({ queryKey: ['discovery'] });
            }}
          />
        )}
      </View>
    </VerifiedGuard>
  );
}

// Animated Header Component
const AnimatedHeader = ({ 
  visible, 
  onFilterPress, 
  colors 
}: { 
  visible: boolean; 
  onFilterPress: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
}) => {
  const [isPressing, setIsPressing] = useState(false);
  
  return (
    <PressableScale 
      onPress={onFilterPress}
      onPressIn={() => setIsPressing(true)}
      onPressOut={() => setIsPressing(false)}
      scaleOnPress={0.95}
      style={styles.header}
    >
      <View style={styles.headerLeft}>
        <FadeIn delay={100} duration={300}>
          <Text style={styles.headerTitle}>Discover</Text>
        </FadeIn>
      </View>
      <View style={styles.headerRight}>
        <PressableScale
          onPress={onFilterPress}
          scaleOnPress={0.9}
          style={styles.filterButton}
          accessibilityLabel="Discovery filters"
        >
          <SlidersHorizontal size={20} color={colors.text?.secondary || '#B0B0B0'} strokeWidth={2} />
        </PressableScale>
      </View>
    </PressableScale>
  );
};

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
    paddingTop: 50,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F5F5F5',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B0B0B0',
  },
});