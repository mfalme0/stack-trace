import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { ArrowLeft, Heart, Star, Brain, Globe, Leaf, Shield, Users, BookOpen, Zap } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { api } from '@/api/client';
import { useState } from 'react';

const VALUES = [
  { id: 'honesty', name: 'Honesty', icon: Heart, desc: 'Truthfulness in all interactions' },
  { id: 'kindness', name: 'Kindness', icon: Star, desc: 'Compassion toward others' },
  { id: 'growth', name: 'Personal Growth', icon: Brain, desc: 'Continuous self-improvement' },
  { id: 'curiosity', name: 'Curiosity', icon: Zap, desc: 'Love of learning and exploring' },
  { id: 'authenticity', name: 'Authenticity', icon: Users, desc: 'Being genuine and true to oneself' },
  { id: 'respect', name: 'Respect', icon: Shield, desc: 'Valuing boundaries and differences' },
  { id: 'open_mindedness', name: 'Open-mindedness', icon: BookOpen, desc: 'Willingness to consider new ideas' },
  { id: 'responsibility', name: 'Responsibility', icon: Globe, desc: 'Accountability for one\'s actions' },
  { id: 'creativity', name: 'Creativity', icon: Leaf, desc: 'Expressing oneself creatively' },
  { id: 'balance', name: 'Balance', icon: Heart, desc: 'Harmony in life\'s aspects' },
  { id: 'loyalty', name: 'Loyalty', icon: Star, desc: 'Commitment to people and values' },
  { id: 'independence', name: 'Independence', icon: Brain, desc: 'Self-reliance and autonomy' },
  { id: 'empathy', name: 'Empathy', icon: Users, desc: 'Understanding others\' feelings' },
  { id: 'integrity', name: 'Integrity', icon: Shield, desc: 'Consistent moral principles' },
  { id: 'adventure', name: 'Adventure', icon: Zap, desc: 'Embracing new experiences' },
] as const;

export default function ValuesScreen() {
  const { colors, spacing, typography } = useTheme();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleValue = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < 15) {
        next.add(id);
      }
      return next;
    });
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    try {
      await api.patch('/me', { values: Array.from(selectedIds) });
      router.push('/(onboarding)/comm-prefs' as any);
    } catch (err) {
      console.error('Failed to save values:', err);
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
            <View style={[styles.progressFill, { width: '50%' }]} />
          </View>
          <Text style={styles.progressText}>Step 6 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Your Values
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            What matters most to you? Select up to 15. All optional.
          </Text>
        </View>

        <View style={styles.counter}>
          <Text style={styles.counterText}>{selectedIds.size} of 15 selected</Text>
        </View>

        <View style={styles.list}>
          {VALUES.map(({ id, name, icon: Icon, desc }) => {
            const isSelected = selectedIds.has(id);
            return (
              <Button
                key={id}
                variant={isSelected ? 'primary' : 'outline'}
                size="md"
                fullWidth
                style={styles.valueItem}
                onPress={() => toggleValue(id)}
                disabled={!isSelected && selectedIds.size >= 15}
                accessibilityLabel={name}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
              >
                <View style={styles.valueContent}>
                  <View style={[styles.valueIcon, { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                    <Icon size={20} color={isSelected ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                  </View>
                  <View style={styles.valueText}>
                    <Text style={[styles.valueName, { color: isSelected ? colors.background.primary : colors.text.primary }]}>
                      {name}
                    </Text>
                    <Text style={[styles.valueDesc, { color: isSelected ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                      {desc}
                    </Text>
                  </View>
                </View>
              </Button>
            );
          })}
        </View>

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
          onPress={() => router.push('/(onboarding)/comm-prefs' as any)}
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
  list: {
    gap: 8,
  },
  valueItem: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  valueIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    flex: 1,
  },
  valueName: {
    fontSize: 15,
    fontWeight: '600',
  },
  valueDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
});