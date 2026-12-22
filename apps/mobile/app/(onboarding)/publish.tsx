import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { CheckCircle2, Sparkles, Heart, Users, Shield, ArrowRight } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useEffect } from 'react';

export default function PublishScreen() {
  const { colors, spacing, typography } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/(tabs)/discover' as any);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.iconBg}>
            <CheckCircle2 size={48} color={colors.semantic.success.primary} strokeWidth={2} />
          </View>
        </View>

        <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
          Profile Published!
        </Text>

        <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
          You're now discoverable. Start meeting thoughtful people.
        </Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <View style={styles.featureIcon}>
              <Sparkles size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <Text style={styles.featureLabel}>Free to like & match</Text>
          </View>
          <View style={styles.feature}>
            <View style={styles.featureIcon}>
              <Heart size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <Text style={styles.featureLabel}>Verified community</Text>
          </View>
          <View style={styles.feature}>
            <View style={styles.featureIcon}>
              <Users size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <Text style={styles.featureLabel}>Expressive profiles</Text>
          </View>
          <View style={styles.feature}>
            <View style={styles.featureIcon}>
              <Shield size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <Text style={styles.featureLabel}>Safe & respectful</Text>
          </View>
        </View>

        <Button
          size="lg"
          fullWidth
          onPress={() => router.replace('/(tabs)/discover' as any)}
          accessibilityLabel="Start discovering"
        >
          Start Discovering
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  iconContainer: {
    marginBottom: 8,
  },
  iconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  features: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
  },
  feature: {
    alignItems: 'center',
    gap: 8,
    width: '45%',
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#B0B0B0',
    textAlign: 'center',
  },
});