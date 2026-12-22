import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';

export default function AppealSubmittedScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.successIcon, { backgroundColor: theme.colors.success }]}>
          <Text style={styles.successIconText}>✓</Text>
        </View>

        <Text style={styles.title}>Appeal Submitted</Text>
        <Text style={styles.subtitle}>
          Your request for manual review has been received. Our team will review your case within 24-48 hours.
        </Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={[styles.infoValue, { color: theme.colors.warning }]}>Under Review</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expected Response</Text>
            <Text style={styles.infoValue}>24-48 hours</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Notification</Text>
            <Text style={styles.infoValue}>Push & In-App</Text>
          </View>
        </View>

        <Text style={styles.whatNextTitle}>What happens next?</Text>
        <View style={styles.steps}>
          <Step number="1" text="Our team reviews your appeal and verification data" />
          <Step number="2" text="You'll receive a push notification with the outcome" />
          <Step number="3" text="If approved: Full access granted immediately" />
          <Step number="4" text="If denied: You can retry verification after 7 days" />
        </View>

        <Button
          title="Back to Home"
          onPress={() => router.replace('/(tabs)' as any)}
          fullWidth
          size="lg"
          variant="primary"
        />
      </View>
    </View>
  );
}

function Step({ number, text }: { number: string; text: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.step}>
      <View style={[styles.stepNumber, { backgroundColor: theme.colors.primary }]}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    gap: 24,
    maxWidth: 400,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successIconText: {
    fontSize: 36,
    color: '#0A0A0A',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F5',
    fontFamily: 'Geist_700Bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#B0B0B0',
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'Inter_400Regular',
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: '#888888',
    fontFamily: 'Inter_400Regular',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F5F5F5',
    fontFamily: 'Inter_600SemiBold',
  },
  whatNextTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
    fontFamily: 'Inter_600SemiBold',
    width: '100%',
    textAlign: 'left',
  },
  steps: {
    width: '100%',
    gap: 12,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0A0A0A',
    fontFamily: 'Inter_700Bold',
  },
  stepText: {
    fontSize: 14,
    color: '#B0B0B0',
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
  },
});