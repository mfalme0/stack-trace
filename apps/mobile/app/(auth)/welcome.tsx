import { View, Text, StyleSheet, Image } from 'react-native';
import { Link } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { Sparkles, Heart, Shield, Users } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';

export default function WelcomeScreen() {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Sparkles size={48} color={colors.accent.primary} strokeWidth={2} />
        </View>
        <Text style={[styles.title, { fontSize: typography['display-lg'].size, lineHeight: typography['display-lg'].lineHeight, fontWeight: typography['display-lg'].weight, color: colors.text.primary }]}>
          Stack Trace
        </Text>
        <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
          Intentional connections for thoughtful people
        </Text>
      </View>

      <View style={styles.features}>
        <View style={styles.feature}>
          <View style={styles.featureIcon}>
            <Heart size={24} color={colors.accent.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.featureTitle, { fontSize: typography['heading-sm'].size, lineHeight: typography['heading-sm'].lineHeight, fontWeight: typography['heading-sm'].weight, color: colors.text.primary }]}>
            Free to like & match
          </Text>
          <Text style={[styles.featureDesc, { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: colors.text.tertiary }]}>
            Unlimited likes, all incoming likes visible, no paywalls
          </Text>
        </View>

        <View style={styles.feature}>
          <View style={styles.featureIcon}>
            <Shield size={24} color={colors.accent.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.featureTitle, { fontSize: typography['heading-sm'].size, lineHeight: typography['heading-sm'].lineHeight, fontWeight: typography['heading-sm'].weight, color: colors.text.primary }]}>
            Verified adults only
          </Text>
          <Text style={[styles.featureDesc, { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: colors.text.tertiary }]}>
            Mandatory identity verification keeps the community safe
          </Text>
        </View>

        <View style={styles.feature}>
          <View style={styles.featureIcon}>
            <Users size={24} color={colors.accent.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.featureTitle, { fontSize: typography['heading-sm'].size, lineHeight: typography['heading-sm'].lineHeight, fontWeight: typography['heading-sm'].weight, color: colors.text.primary }]}>
            Expressive profiles
          </Text>
          <Text style={[styles.featureDesc, { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: colors.text.tertiary }]}>
            Interests, values, communication style & more
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          size="lg"
          fullWidth
          onPress={() => router.push('/(auth)/signup' as any)}
          accessibilityLabel="Create your account"
        >
          Create Account
        </Button>
        <Button
          variant="outline"
          size="lg"
          fullWidth
          onPress={() => router.push('/(auth)/signin' as any)}
          accessibilityLabel="Sign in to your account"
        >
          Sign In
        </Button>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: colors.text.tertiary }]}>
          By continuing, you agree to our
          <Text style={{ color: colors.text.link }}> Terms of Service </Text>
          and acknowledge our
          <Text style={{ color: colors.text.link }}> Privacy Notice</Text>.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    marginBottom: 24,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  features: {
    gap: 20,
    marginBottom: 40,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  featureTitle: {
    marginBottom: 4,
  },
  featureDesc: {},
  actions: {
    gap: 12,
    marginBottom: 24,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: '#2A2A2A',
  },
  footerText: {
    textAlign: 'center',
  },
});