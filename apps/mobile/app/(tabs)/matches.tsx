import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { MatchList } from '@/features/matches/MatchList';

export default function MatchesScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  const handleRefresh = () => {
    // Refresh is handled by MatchList
  };

  return (
    <View style={styles.container}>
      <MatchList onRefresh={handleRefresh} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
});