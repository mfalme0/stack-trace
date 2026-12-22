import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { FileText, Shield, Clock, ArrowLeft, Mail } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useVerificationStatus } from '@/features/verification/hooks/useVerificationStatus';

export default function ManualReviewScreen() {
  const { colors, spacing, typography } = useTheme();
  const { status } = useVerificationStatus();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} accessibilityLabel="Back" onPress={() => router.back()}>
          Back
        </Button>
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.iconBg}>
            <FileText size={48} color={colors.accent.primary} strokeWidth={2} />
          </View>
        </View>

        <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
          Manual Review
        </Text>

        <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
          Your verification is being reviewed by our team. We'll notify you of the outcome.
        </Text>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={styles.statusIcon}>
              <Shield size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.statusInfo}>
              <Text style={styles.statusLabel}>Current Status</Text>
              <Text style={styles.statusValue}>Under Manual Review</Text>
            </View>
          </View>
        </View>

        <View style={styles.whatToExpect}>
          <Text style={styles.sectionTitle}>What to expect</Text>
          <View style={styles.expectItem}>
            <View style={styles.expectIcon}>
              <Clock size={20} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.expectContent}>
              <Text style={styles.expectTitle}>Review within 24 hours</Text>
              <Text style={styles.expectDesc}>Our team typically completes reviews within one business day.</Text>
            </View>
          </View>
          <View style={styles.expectItem}>
            <View style={styles.expectIcon}>
              <Mail size={20} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.expectContent}>
              <Text style={styles.expectTitle}>Notification via email</Text>
              <Text style={styles.expectDesc}>You'll receive an email once the review is complete.</Text>
            </View>
          </View>
          <View style={styles.expectItem}>
            <View style={styles.expectIcon}>
              <Shield size={20} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.expectContent}>
              <Text style={styles.expectTitle}>Outcome options</Text>
              <Text style={styles.expectDesc}>Approved → full access. Not approved → retry or appeal.</Text>
            </View>
          </View>
        </View>

        <View style={styles.support}>
          <Text style={styles.supportTitle}>Need help?</Text>
          <Text style={styles.supportText}>
            Contact our support team at{' '}
            <Text style={styles.link}>support@stacktrace.app</Text>
            {' '}for assistance with the review process.
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            variant="outline"
            size="md"
            fullWidth
            onPress={() => router.back()}
            leftIcon={<ArrowLeft size={18} color={colors.accent.primary} strokeWidth={2} />}
          >
            Back to Verification
          </Button>
        </View>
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
  header: {
    marginTop: 10,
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
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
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
  statusCard: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 12,
    color: '#808080',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
    marginTop: 2,
  },
  whatToExpect: {
    width: '100%',
    gap: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
    marginBottom: 12,
  },
  expectItem: {
    flexDirection: 'row',
    gap: 12,
  },
  expectIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  expectContent: {
    flex: 1,
  },
  expectTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  expectDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: '#B0B0B0',
    marginTop: 2,
  },
  support: {
    width: '100%',
    backgroundColor: 'rgba(187, 134, 252, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(187, 134, 252, 0.3)',
    borderRadius: 12,
    padding: 16,
    gap: 8,
    marginTop: 8,
  },
  supportTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#BB86FC',
  },
  supportText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#B0B0B0',
  },
  link: {
    color: '#BB86FC',
    fontWeight: '500',
  },
  actions: {
    width: '100%',
    marginTop: 16,
  },
});