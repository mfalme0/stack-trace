import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { ArrowLeft, Move, Type, Contrast, Eye, Zap, Volume2 } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { api } from '@/api/client';
import { useState } from 'react';

const ACCESSIBILITY_OPTIONS = [
  {
    key: 'reducedMotion',
    label: 'Reduced Motion',
    desc: 'Minimize animations and transitions',
    icon: Move,
  },
  {
    key: 'largeText',
    label: 'Large Text',
    desc: 'Increase text size across the app',
    icon: Type,
  },
  {
    key: 'highContrast',
    label: 'High Contrast',
    desc: 'Enhance color contrast for readability',
    icon: Contrast,
  },
  {
    key: 'screenReaderOptimized',
    label: 'Screen Reader Optimized',
    desc: 'Improve VoiceOver/TalkBack experience',
    icon: Eye,
  },
  {
    key: 'hapticFeedback',
    label: 'Haptic Feedback',
    desc: 'Vibration feedback for interactions',
    icon: Zap,
  },
] as const;

export default function AccessibilityScreen() {
  const { colors, spacing, typography } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefs, setPrefs] = useState({
    reducedMotion: false,
    largeText: false,
    highContrast: false,
    screenReaderOptimized: false,
    hapticFeedback: true,
  });

  const togglePref = (key: string) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key as keyof typeof prefs] }));
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    try {
      await api.patch('/me', { accessibilityPreferences: prefs });
      router.push('/(onboarding)/preview' as any);
    } catch (err) {
      console.error('Failed to save:', err);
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
            <View style={[styles.progressFill, { width: '75%' }]} />
          </View>
          <Text style={styles.progressText}>Step 9 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Accessibility
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Customize the app to work better for you.
          </Text>
        </View>

        <View style={styles.list}>
          {ACCESSIBILITY_OPTIONS.map(({ key, label, desc, icon: Icon }) => {
            const isEnabled = prefs[key as keyof typeof prefs];
            return (
              <Button
                key={key}
                variant={isEnabled ? 'primary' : 'outline'}
                size="md"
                fullWidth
                style={styles.item}
                onPress={() => togglePref(key)}
              >
                <View style={styles.itemContent}>
                  <View style={[styles.itemIcon, { backgroundColor: isEnabled ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                    <Icon size={20} color={isEnabled ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                  </View>
                  <View style={styles.itemText}>
                    <Text style={[styles.itemLabel, { color: isEnabled ? colors.background.primary : colors.text.primary }]}>
                      {label}
                    </Text>
                    <Text style={[styles.itemDesc, { color: isEnabled ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                      {desc}
                    </Text>
                  </View>
                </View>
              </Button>
            );
          })}
        </View>

        <View style={styles.note}>
          <Text style={styles.noteText}>
            These settings can be changed anytime in Settings → Accessibility.
          </Text>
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
          onPress={() => router.push('/(onboarding)/preview' as any)}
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
  list: {
    gap: 8,
    marginTop: 8,
  },
  item: {
    padding: 16,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  note: {
    marginTop: 16,
    padding: 16,
    backgroundColor: 'rgba(187, 134, 252, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(187, 134, 252, 0.3)',
    borderRadius: 12,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#B0B0B0',
    textAlign: 'center',
  },
});