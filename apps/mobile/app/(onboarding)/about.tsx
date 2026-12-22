import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@stack-trace/design-system';
import { Briefcase, GraduationCap, ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { aboutSchema, type AboutInput } from '@stack-trace/validation';
import { api } from '@/api/client';
import { useState } from 'react';

export default function AboutScreen() {
  const { colors, spacing, typography } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AboutInput>({
    resolver: zodResolver(aboutSchema),
    defaultValues: { bio: '', occupation: '', education: '' },
  });

  const onSubmit = async (data: AboutInput) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await api.patch('/me', {
        bio: data.bio || undefined,
        occupation: data.occupation || undefined,
        education: data.education || undefined,
      });
      router.push('/(onboarding)/intentions' as any);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to save. Please try again.');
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
            <View style={[styles.progressFill, { width: '25%' }]} />
          </View>
          <Text style={styles.progressText}>Step 3 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            About You
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Share a bit about yourself. All fields are optional.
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
              label="Bio"
              placeholder="Tell people about yourself…"
              multiline
              numberOfLines={5}
              maxLength={500}
              leftIcon={<Text style={{ fontSize: 20 }}>📝</Text>}
              error={errors.bio?.message}
              {...{
                control,
                name: 'bio',
              }}
              style={{ textAlignVertical: 'top', paddingTop: 12 }}
            />

            <Input
              label="Occupation (optional)"
              placeholder="What do you do?"
              leftIcon={<Briefcase size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.occupation?.message}
              {...{
                control,
                name: 'occupation',
              }}
            />

            <Input
              label="Education (optional)"
              placeholder="Where did you study?"
              leftIcon={<GraduationCap size={20} color={colors.text.tertiary} strokeWidth={2} />}
              error={errors.education?.message}
              {...{
                control,
                name: 'education',
              }}
            />
          </View>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityLabel="Continue"
          >
            Continue
          </Button>
        </form>

        <Button
          variant="ghost"
          size="md"
          fullWidth
          onPress={() => router.push('/(onboarding)/intentions' as any)}
          accessibilityLabel="Skip this step"
        >
          Skip for Now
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