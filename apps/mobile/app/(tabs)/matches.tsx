import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { MatchList } from '@/features/matches/MatchList';
import { MatchCelebration } from '@stack-trace/design-system/motion';
import { useState } from 'react';

export default function MatchesScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [celebration, setCelebration] = useState<{ visible: boolean; userName?: string }>({ visible: false });

  const handleRefresh = () => {
    // Refresh is handled by MatchList
  };

  const handleNewMatch = (userName?: string) => {
    setCelebration({ visible: true, userName });
  };

  const handleCelebrationComplete = () => {
    setCelebration({ visible: false });
  };

  return (
    <View style={styles.container}>
      <MatchList 
        onRefresh={handleRefresh} 
        onNewMatch={handleNewMatch}
      />
      
      {/* Match Celebration Overlay */}
      <MatchCelebration
        isVisible={celebration.visible}
        userName={celebration.userName}
        onComplete={handleCelebrationComplete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
});