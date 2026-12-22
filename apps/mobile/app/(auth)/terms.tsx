import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { ArrowLeft, CheckCircle2, FileText } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useState } from 'react';

export default function TermsScreen() {
  const { colors, spacing, typography } = useTheme();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const canContinue = acceptedTerms && acceptedPrivacy;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} accessibilityLabel="Back" onPress={() => router.back()}>
            Back
          </Button>
        </View>

        <View style={styles.titleSection}>
          <View style={styles.iconContainer}>
            <FileText size={48} color={colors.accent.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Terms & Privacy
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Please read and acknowledge our policies before continuing
          </Text>
        </View>

        <View style={styles.policyCard}>
          <View style={styles.policyHeader}>
            <View style={styles.policyIcon}>
              <FileText size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.policyTitle}>
              <Text style={styles.policyName}>Terms of Service</Text>
              <Text style={styles.policyVersion}>Version 1.0 • Last updated December 2026</Text>
            </View>
          </View>
          <View style={styles.policyContent}>
            <Text style={styles.policyText}>
              By creating an account on Stack Trace, you agree to these Terms of Service ("Terms").
              Please read them carefully.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>1. Eligibility</Text>
              You must be at least 18 years old to use Stack Trace. By using the service, you represent
              and warrant that you meet this requirement.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>2. Identity Verification</Text>
              All users must complete mandatory identity verification before accessing dating features.
              Verification is free and conducted by a trusted third-party provider.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>3. Account Responsibility</Text>
              You are responsible for maintaining the confidentiality of your account credentials and
              for all activities that occur under your account.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>4. Acceptable Use</Text>
              You agree not to use Stack Trace for any unlawful or prohibited purpose, including but
              not limited to harassment, impersonation, fraud, or spam.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>5. Intellectual Property</Text>
              Stack Trace and its content are protected by intellectual property laws. You retain
              ownership of your profile content but grant us a license to display it.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>6. Termination</Text>
              We may suspend or terminate your account for violations of these Terms. You may delete
              your account at any time through the app settings.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>7. Disclaimer</Text>
              Stack Trace is provided "as is" without warranties. We do not guarantee matches,
              compatibility, or specific outcomes.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>8. Governing Law</Text>
              These Terms are governed by the laws of Kenya, where Stack Trace is operated.
            </Text>
          </View>
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onPress={() => router.push('/terms/full' as any)}
            leftIcon={<ArrowLeft size={16} color={colors.accent.primary} strokeWidth={2} />}
          >
            Read Full Terms
          </Button>
        </View>

        <View style={styles.policyCard}>
          <View style={styles.policyHeader}>
            <View style={styles.policyIcon}>
              <FileText size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.policyTitle}>
              <Text style={styles.policyName}>Privacy Notice</Text>
              <Text style={styles.policyVersion}>Version 1.0 • Last updated December 2026</Text>
            </View>
          </View>
          <View style={styles.policyContent}>
            <Text style={styles.policyText}>
              Your privacy matters. This notice explains what data we collect, how we use it, and your rights.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>Data We Collect</Text>
              Account info (email, phone, display name, date of birth), profile content, photos,
              preferences, verification data (processed by provider), usage analytics, and device info.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>How We Use Your Data</Text>
              To provide the service, verify identity, match users, enable messaging, improve the product,
              ensure safety, and comply with legal obligations.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>Verification Data</Text>
              Identity documents and biometric data are processed by our verification provider. We store
              only the verification outcome and provider reference, not raw documents or biometric templates.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>Data Sharing</Text>
              We do not sell your data. We share data only with service providers (verification, hosting,
              analytics) under strict contracts, or when required by law.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>Your Rights</Text>
              Access, correct, delete, or export your data. Object to processing. Withdraw consent.
              Contact privacy@stacktrace.app.
            </Text>
            <Text style={styles.policyText}>
              <Text style={styles.policyBold}>Retention</Text>
              Account data retained while account is active. Deleted within 30 days of account deletion,
              subject to legal retention requirements.
            </Text>
          </View>
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onPress={() => router.push('/privacy/full' as any)}
            leftIcon={<ArrowLeft size={16} color={colors.accent.primary} strokeWidth={2} />}
          >
            Read Full Privacy Notice
          </Button>
        </View>

        <View style={styles.acknowledgements}>
          <View style={styles.ackItem}>
            <Button
              variant={acceptedTerms ? 'primary' : 'outline'}
              size="md"
              fullWidth
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              <View style={styles.ackContent}>
                <CheckCircle2 size={20} color={acceptedTerms ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                <Text style={[styles.ackText, { color: acceptedTerms ? colors.background.primary : colors.text.primary }]}>
                  I have read and accept the Terms of Service
                </Text>
              </View>
            </Button>
          </View>
          <View style={styles.ackItem}>
            <Button
              variant={acceptedPrivacy ? 'primary' : 'outline'}
              size="md"
              fullWidth
              onPress={() => setAcceptedPrivacy(!acceptedPrivacy)}
            >
              <View style={styles.ackContent}>
                <CheckCircle2 size={20} color={acceptedPrivacy ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                <Text style={[styles.ackText, { color: acceptedPrivacy ? colors.background.primary : colors.text.primary }]}>
                  I acknowledge the Privacy Notice
                </Text>
              </View>
            </Button>
          </View>
        </View>

        <Button
          size="lg"
          fullWidth
          disabled={!canContinue}
          onPress={() => router.replace('/(auth)/verification-intro' as any)}
          accessibilityLabel={canContinue ? 'Continue to verification' : 'Please accept terms and privacy notice'}
        >
          Continue
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 24,
  },
  header: {
    marginTop: 10,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  policyCard: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  policyIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  policyTitle: {
    flex: 1,
  },
  policyName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  policyVersion: {
    fontSize: 12,
    color: '#808080',
    marginTop: 2,
  },
  policyContent: {
    gap: 12,
  },
  policyText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#B0B0B0',
  },
  policyBold: {
    fontWeight: '600',
    color: '#F5F5F5',
  },
  acknowledgements: {
    gap: 12,
    marginTop: 8,
  },
  ackItem: {},
  ackContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ackText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
});