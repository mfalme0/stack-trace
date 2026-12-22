import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@stack-trace/design-system';
import { ArrowLeft, Heart, MessageSquare, Users, Compass, Search } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { intentionsSchema, type IntentionsInput } from '@stack-trace/validation';
import { api } from '@/api/client';
import { useState } from 'react';

const INTENTIONS = [
  { value: 'long_term', label: 'Long-term relationship', desc: 'Looking for a serious, committed partnership', icon: Heart },
  { value: 'short_term', label: 'Short-term dating', desc: 'Open to dating without long-term commitment', icon: MessageSquare },
  { value: 'casual', label: 'Casual connection', desc: 'Keeping things light and fun', icon: Users },
  { value: 'friendship', label: 'Friendship first', desc: 'Want to build a friendship before anything else', icon: Compass },
  { value: 'exploring', label: 'Still exploring', desc: 'Not sure yet, open to seeing what happens', icon: Search },
] as const;

export default function IntentionsScreen() {
  const { colors, spacing, typography } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<IntentionsInput['type']>('exploring');
  const [description, setDescription] = useState('');

  const handleContinue = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await api.patch('/me', {
        intentions: { type: selectedType, description: description || undefined },
      });
      router.push('/(onboarding)/interests' as any);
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
            <View style={[styles.progressFill, { width: '33.33%' }]} />
          </View>
          <Text style={styles.progressText}>Step 4 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            What are you looking for?
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            This helps us show you people with similar intentions.
          </Text>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.options}>
          {INTENTIONS.map(({ value, label, desc, icon: Icon }) => (
            <Button
              key={value}
              variant={selectedType === value ? 'primary' : 'outline'}
              size="lg"
              fullWidth
              style={styles.optionButton}
              onPress={() => setSelectedType(value)}
              accessibilityLabel={label}
              accessibilityRole="radio"
              accessibilityState={{ checked: selectedType === value }}
            >
              <View style={styles.optionContent}>
                <View style={[styles.optionIcon, { backgroundColor: selectedType === value ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                  <Icon size={22} color={selectedType === value ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                </View>
                <View style={styles.optionText}>
                  <Text style={[styles.optionLabel, { color: selectedType === value ? colors.background.primary : colors.text.primary }]}>{label}</Text>
                  <Text style={[styles.optionDesc, { color: selectedType === value ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>{desc}</Text>
                </View>
              </View>
            </Button>
          ))}
        </View>

        <Input
          label="Additional details (optional)"
          placeholder="Anything else you'd like to share about what you're looking for?"
          multiline
          numberOfLines={3}
          maxLength={300}
          value={description}
          onChangeText={setDescription}
          style={{ marginTop: 16 }}
        />

        <Button
          size="lg"
          fullWidth
          loading={isSubmitting}
          disabled={isSubmitting}
          onPress={handleContinue}
          accessibilityLabel="Continue"
        >
          Continue
        </Button>

        <Button
          variant="ghost"
          size="md"
          fullWidth
          onPress={() => router.push('/(onboarding)/interests' as any)}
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
  options: {
    gap: 12,
    marginTop: 8,
  },
  optionButton: {
    padding: 16,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
});