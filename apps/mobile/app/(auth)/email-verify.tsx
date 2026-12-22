import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@stack-trace/design-system';
import { Mail, ArrowLeft, RefreshCw } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { emailVerificationSchema, type EmailVerificationInput } from '@stack-trace/validation';
import { useState } from 'react';
import { api } from '@/api/client';

export default function EmailVerifyScreen() {
  const { colors, spacing, typography } = useTheme();
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailVerificationInput>({
    resolver: zodResolver(emailVerificationSchema),
    defaultValues: { code: '' },
  });

  const onSubmit = async (data: EmailVerificationInput) => {
    setError(null);
    try {
      await api.post('/auth/email/verify', { code: data.code });
      setSuccess(true);
      setTimeout(() => {
        router.replace('/(auth)/verification-intro' as any);
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Invalid or expired code. Please try again.');
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setError(null);
    try {
      await api.post('/auth/email/verify/resend', {});
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} accessibilityLabel="Back" onPress={() => router.back()}>
            Back
          </Button>
        </View>

        <View style={styles.titleSection}>
          <View style={styles.iconContainer}>
            <Mail size={48} color={colors.accent.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Verify your email
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            We sent a 6-digit code to your email. Enter it below to continue.
          </Text>
        </View>

        {success && (
          <View style={styles.successContainer}>
            <Text style={styles.successText}>Email verified! Redirecting…</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <View style={styles.form}>
            <Input
              label="Verification Code"
              placeholder="123456"
              keyboardType="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              textAlign="center"
              leftIcon={<Mail size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.code?.message}
              {...{
                control,
                name: 'code',
                rules: { required: 'Code is required' },
              }}
            />
          </View>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting || success}
            accessibilityLabel="Verify email"
          >
            Verify
          </Button>
        </form>

        <View style={styles.resend}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          <Button
            variant="ghost"
            size="sm"
            onPress={handleResend}
            loading={isResending}
            disabled={isResending || success}
          >
            Resend Code
          </Button>
        </View>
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
    justifyContent: 'center',
  },
  header: {
    marginTop: 10,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: 40,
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
  successContainer: {
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  successText: {
    fontSize: 14,
    color: '#00E676',
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.3)',
    borderRadius: 12,
    padding: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#FF5252',
    textAlign: 'center',
  },
  form: {
    marginTop: 8,
    maxWidth: 280,
    alignSelf: 'center',
  },
  resend: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  resendText: {
    fontSize: 14,
    color: '#808080',
  },
});