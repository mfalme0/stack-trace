import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@stack-trace/design-system';
import { Mail, Lock, ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { loginSchema, type LoginInput } from '@stack-trace/validation';
import { useState } from 'react';

export default function SignInScreen() {
  const { colors, spacing, typography } = useTheme();
  const { login, isLoading, error: authError } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginInput) => {
    setError(null);
    try {
      await login(data.email, data.password);
      router.replace('/(tabs)/discover' as any);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Sign in failed. Please try again.');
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
          <Link href="/(auth)/welcome" asChild>
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} accessibilityLabel="Back">
              Back
            </Button>
          </Link>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Welcome back
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Sign in to continue to Stack Trace
          </Text>
        </View>

        {(authError || error) && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{authError || error}</Text>
          </View>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <View style={styles.form}>
            <Input
              label="Email"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              leftIcon={<Mail size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.email?.message}
              {...{
                control,
                name: 'email',
                rules: { required: 'Email is required' },
              }}
            />

            <Input
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              showPasswordToggle
              autoComplete="password"
              leftIcon={<Lock size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.password?.message}
              {...{
                control,
                name: 'password',
                rules: { required: 'Password is required' },
              }}
            />

            <View style={styles.forgotPassword}>
              <Link href="/(auth)/forgot-password" asChild>
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </Link>
            </View>
          </View>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isLoading || isSubmitting}
            disabled={isLoading || isSubmitting}
            accessibilityLabel="Sign in"
          >
            Sign In
          </Button>
        </form>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <Button
          variant="outline"
          size="lg"
          fullWidth
          onPress={() => router.push('/(auth)/signup' as any)}
          accessibilityLabel="Create an account"
        >
          Create Account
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
    marginTop: 20,
  },
  title: {},
  subtitle: {},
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
    gap: 16,
    marginTop: 8,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -8,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: '#BB86FC',
    fontWeight: '500',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#2A2A2A',
  },
  dividerText: {
    fontSize: 14,
    color: '#808080',
  },
});