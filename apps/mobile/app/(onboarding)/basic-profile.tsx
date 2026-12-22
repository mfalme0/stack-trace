import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@stack-trace/design-system';
import { User, Calendar, ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { basicProfileSchema, type BasicProfileInput } from '@stack-trace/validation';
import { api } from '@/api/client';
import { useState } from 'react';

export default function BasicProfileScreen() {
  const { colors, spacing, typography } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BasicProfileInput>({
    resolver: zodResolver(basicProfileSchema),
    defaultValues: { displayName: '', dateOfBirth: '', pronouns: '' },
  });

  const onSubmit = async (data: BasicProfileInput) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await api.patch('/me', {
        displayName: data.displayName,
        dateOfBirth: data.dateOfBirth,
        pronouns: data.pronouns || undefined,
      });
      router.push('/(onboarding)/photos' as any);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsSubmitting(false);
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

        <View style={styles.progress}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '8.33%' }]} />
          </View>
          <Text style={styles.progressText}>Step 1 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Basic Profile
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            This info helps others get to know you. You can change it later.
          </Text>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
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
              label="Pronouns (optional)"
              placeholder="e.g., they/them, he/him, she/her"
              autoCapitalize="none"
              leftIcon={<User size={20} color={colors.text.tertiary} strokeWidth={2} />}
              {...{
                control,
                name: 'pronouns',
              }}
            />
          </View>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityLabel="Save and continue"
          >
            Continue
          </Button>
        </form>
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
  progress: {
    gap: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#2A2A2A',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#BB86FC',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#808080',
    textAlign: 'center',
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
});