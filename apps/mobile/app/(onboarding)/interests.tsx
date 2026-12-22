import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { ArrowLeft, Check, Plus } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { api } from '@/api/client';
import { useState } from 'react';

const INTERESTS = [
  { id: 'tech', name: 'Technology', category: 'Tech' },
  { id: 'coding', name: 'Coding', category: 'Tech' },
  { id: 'gaming', name: 'Gaming', category: 'Entertainment' },
  { id: 'reading', name: 'Reading', category: 'Lifestyle' },
  { id: 'music', name: 'Music', category: 'Entertainment' },
  { id: 'movies', name: 'Movies & TV', category: 'Entertainment' },
  { id: 'cooking', name: 'Cooking', category: 'Lifestyle' },
  { id: 'fitness', name: 'Fitness', category: 'Health' },
  { id: 'hiking', name: 'Hiking & Outdoors', category: 'Nature' },
  { id: 'travel', name: 'Travel', category: 'Lifestyle' },
  { id: 'photography', name: 'Photography', category: 'Creative' },
  { id: 'art', name: 'Art & Design', category: 'Creative' },
  { id: 'science', name: 'Science', category: 'Learning' },
  { id: 'philosophy', name: 'Philosophy', category: 'Learning' },
  { id: 'languages', name: 'Languages', category: 'Learning' },
  { id: 'writing', name: 'Writing', category: 'Creative' },
  { id: 'boardgames', name: 'Board Games', category: 'Entertainment' },
  { id: 'pets', name: 'Pets', category: 'Lifestyle' },
  { id: 'meditation', name: 'Meditation', category: 'Health' },
  { id: 'coffee', name: 'Coffee Culture', category: 'Lifestyle' },
];

export default function InterestsScreen() {
  const { colors, spacing, typography } = useTheme();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleInterest = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < 10) {
        next.add(id);
      }
      return next;
    });
  };

  const handleContinue = async () => {
    if (selectedIds.size === 0) return;
    setIsSubmitting(true);
    try {
      await api.patch('/me', { interests: Array.from(selectedIds) });
      router.push('/(onboarding)/values' as any);
    } catch (err) {
      console.error('Failed to save interests:', err);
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
            <View style={[styles.progressFill, { width: '41.66%' }]} />
          </View>
          <Text style={styles.progressText}>Step 5 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Your Interests
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Select up to 10. You need at least 1 to continue.
          </Text>
        </View>

        <View style={styles.counter}>
          <Text style={styles.counterText}>{selectedIds.size} of 10 selected</Text>
        </View>

        <View style={styles.grid}>
          {INTERESTS.map((interest) => {
            const isSelected = selectedIds.has(interest.id);
            return (
              <Button
                key={interest.id}
                variant={isSelected ? 'primary' : 'outline'}
                size="md"
                style={styles.chip}
                onPress={() => toggleInterest(interest.id)}
                disabled={!isSelected && selectedIds.size >= 10}
                accessibilityLabel={interest.name}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
              >
                <View style={styles.chipContent}>
                  <Text style={[styles.chipText, { color: isSelected ? colors.background.primary : colors.text.primary }]}>
                    {interest.name}
                  </Text>
                  {isSelected && <Check size={16} color={colors.background.primary} strokeWidth={2} />}
                </View>
              </Button>
            );
          })}
        </View>

        <Button
          size="lg"
          fullWidth
          loading={isSubmitting}
          disabled={isSubmitting || selectedIds.size === 0}
          onPress={handleContinue}
          accessibilityLabel="Continue"
        >
          Continue
        </Button>

        <Button
          variant="ghost"
          size="md"
          fullWidth
          onPress={() => router.push('/(onboarding)/values' as any)}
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
  counter: {
    alignItems: 'center',
    marginTop: -8,
  },
  counterText: {
    fontSize: 13,
    color: '#BB86FC',
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
});