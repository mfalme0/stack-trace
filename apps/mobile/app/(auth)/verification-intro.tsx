import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { Shield, UserCheck, Clock, AlertCircle, ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useVerificationStatus } from '@/features/verification/hooks/useVerificationStatus';

export default function VerificationIntroScreen() {
  const { colors, spacing, typography } = useTheme();
  const { startVerification, isLoading } = useVerificationStatus();

  const handleStartVerification = async () => {
    try {
      await startVerification();
      router.push('/verification/provider-handoff' as any);
    } catch (error) {
      console.error('Failed to start verification:', error);
    }
  };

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
            <Shield size={48} color={colors.accent.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Identity Verification
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Required for all users — free and secure
          </Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <UserCheck size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Verified adults only</Text>
              <Text style={styles.infoDesc}>Every user completes identity and age verification before accessing any dating features.</Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <Shield size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Free for everyone</Text>
              <Text style={styles.infoDesc}>Verification is completely free. You will never be charged to prove your identity.</Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <Clock size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Takes a few minutes</Text>
              <Text style={styles.infoDesc}>The process typically takes 2–5 minutes using your government ID and a selfie.</Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <AlertCircle size={24} color={colors.accent.primary} strokeWidth={2} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Privacy protected</Text>
              <Text style={styles.infoDesc}>Your ID and biometric data are processed by our verified provider. We only store the result, not your documents.</Text>
            </View>
          </View>
        </View>

        <View style={styles.whatToExpect}>
          <Text style={styles.sectionTitle}>What to expect</Text>
          <View style={styles.step}>
            <View style={styles.stepNumber}>1</View>
            <Text style={styles.stepText}>Choose your document (National ID or Passport)</Text>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>2</View>
            <Text style={styles.stepText}>Take a clear photo of your document</Text>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>3</View>
            <Text style={styles.stepText}>Take a selfie for liveness check</Text>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>4</View>
            <Text style={styles.stepText}>Wait for verification result</Text>
          </View>
        </View>

        <View style={styles.alternative}>
          <Text style={styles.alternativeTitle}>Need assistance?</Text>
          <Text style={styles.alternativeText}>
            If you cannot complete the automated verification, we offer a secure assisted verification route.
            Contact support for help.
          </Text>
        </View>

        <Button
          size="lg"
          fullWidth
          loading={isLoading}
          disabled={isLoading}
          onPress={handleStartVerification}
          accessibilityLabel="Start identity verification"
        >
          Start Verification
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
  infoCard: {
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    gap: 12,
  },
  infoIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  infoContent: {
    flex: 1,
    justifyContent: 'center',
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F5F5F5',
    marginBottom: 2,
  },
  infoDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: '#B0B0B0',
  },
  whatToExpect: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
    marginBottom: 8,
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
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#B0B0B0',
    flex: 1,
    marginTop: 2,
  },
  alternative: {
    backgroundColor: 'rgba(187, 134, 252, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(187, 134, 252, 0.3)',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  alternativeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#BB86FC',
  },
  alternativeText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#B0B0B0',
  },
});