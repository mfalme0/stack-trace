import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@stack-trace/design-system';
import { Mail, Lock, User, Calendar, ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { registerSchema, type RegisterInput } from '@stack-trace/validation';
import { useState } from 'react';

export default function SignUpScreen() {
  const { colors, spacing, typography } = useTheme();
  const { register, isLoading, error: authError } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      displayName: '',
      dateOfBirth: '',
    },
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterInput) => {
    setError(null);
    try {
      await register({
        email: data.email,
        password: data.password,
        displayName: data.displayName,
        dateOfBirth: data.dateOfBirth,
      });
      router.replace('/(auth)/email-verify' as any);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Registration failed. Please try again.');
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
            Create your account
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Join Stack Trace to meet thoughtful people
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
              label="Display Name"
              placeholder="Your name"
              autoCapitalize="words"
              leftIcon={<User size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.displayName?.message}
              {...{
                control,
                name: 'displayName',
                rules: { required: 'Display name is required' },
              }}
            />

            <Input
              label="Date of Birth"
              placeholder="YYYY-MM-DD"
              keyboardType="numeric"
              maxLength={10}
              leftIcon={<Calendar size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.dateOfBirth?.message}
              {...{
                control,
                name: 'dateOfBirth',
                rules: { required: 'Date of birth is required' },
              }}
            />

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
              secureTextEntry={!showPassword}
              showPasswordToggle={false}
              rightIcon={
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => setShowPassword(!showPassword)}
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} color={colors.text.tertiary} strokeWidth={2} /> : <Eye size={20} color={colors.text.tertiary} strokeWidth={2} />}
                </Button>
              }
              autoComplete="new-password"
              leftIcon={<Lock size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.password?.message}
              {...{
                control,
                name: 'password',
                rules: { required: 'Password is required' },
              }}
            />

            <Input
              label="Confirm Password"
              placeholder="••••••••"
              secureTextEntry={!showConfirmPassword}
              showPasswordToggle={false}
              rightIcon={
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  accessibilityLabel={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={20} color={colors.text.tertiary} strokeWidth={2} /> : <Eye size={20} color={colors.text.tertiary} strokeWidth={2} />}
                </Button>
              }
              autoComplete="new-password"
              leftIcon={<Lock size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.confirmPassword?.message}
              {...{
                control,
                name: 'confirmPassword',
                rules: { required: 'Please confirm your password' },
              }}
            />
          </View>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isLoading || isSubmitting}
            disabled={isLoading || isSubmitting}
            accessibilityLabel="Create account"
          >
            Create Account
          </Button>
        </form>

        <View style={styles.terms}>
          <Text style={styles.termsText}>
            By creating an account, you agree to our{' '}
            <Link href="/(auth)/terms" asChild>
              <Text style={styles.link}>Terms of Service</Text>
            </Link>
            {' '}and acknowledge our{' '}
            <Link href="/(auth)/terms" asChild>
              <Text style={styles.link}>Privacy Notice</Text>
            </Link>
            {'.'}
          </Text>
        </View>

        <View style={styles.signIn}>
          <Text style={styles.signInText}>
            Already have an account?{' '}
            <Link href="/(auth)/signin" asChild>
              <Text style={styles.link}>Sign In</Text>
            </Link>
          </Text>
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
  terms: {
    marginTop: 16,
  },
  termsText: {
    fontSize: 12,
    color: '#808080',
    textAlign: 'center',
    lineHeight: 18,
  },
  link: {
    color: '#BB86FC',
    fontWeight: '500',
  },
  signIn: {
    alignItems: 'center',
    paddingTop: 8,
  },
  signInText: {
    fontSize: 14,
    color: '#B0B0B0',
  },
});