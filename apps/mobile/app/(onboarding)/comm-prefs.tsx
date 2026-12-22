import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@stack-trace/design-system';
import { ArrowLeft, MessageSquare, Clock, Mic, Video, Eye, Keyboard } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { communicationPreferencesSchema, type CommunicationPreferencesInput } from '@stack-trace/validation';
import { api } from '@/api/client';
import { useState } from 'react';

const STYLES = [
  { value: 'direct', label: 'Direct', desc: 'Clear, straightforward communication' },
  { value: 'thoughtful', label: 'Thoughtful', desc: 'Considered, reflective responses' },
  { value: 'playful', label: 'Playful', desc: 'Light, fun, humorous tone' },
  { value: 'deep', label: 'Deep', desc: 'Meaningful, substantive conversations' },
] as const;

const RESPONSE_TIMES = [
  { value: 'immediate', label: 'Immediate', desc: 'Reply as soon as possible' },
  { value: 'within_hours', label: 'Within hours', desc: 'Reply within a few hours' },
  { value: 'within_day', label: 'Within a day', desc: 'Reply within 24 hours' },
  { value: 'flexible', label: 'Flexible', desc: 'No pressure, reply when you can' },
] as const;

export default function CommPrefsScreen() {
  const { colors, spacing, typography } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefs, setPrefs] = useState<CommunicationPreferencesInput>({
    preferredStyle: 'direct',
    responseTimeExpectation: 'within_hours',
    voiceNotes: true,
    videoCalls: true,
    readReceipts: true,
    typingIndicators: true,
  });

  const togglePref = <K extends keyof CommunicationPreferencesInput>(key: K, value: CommunicationPreferencesInput[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    try {
      await api.patch('/me', { communicationPreferences: prefs });
      router.push('/(onboarding)/discovery-prefs' as any);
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
            <View style={[styles.progressFill, { width: '58.33%' }]} />
          </View>
          <Text style={styles.progressText}>Step 7 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Communication Preferences
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Help others understand how you like to communicate.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferred Style</Text>
          <View style={styles.options}>
            {STYLES.map(({ value, label, desc }) => (
              <Button
                key={value}
                variant={prefs.preferredStyle === value ? 'primary' : 'outline'}
                size="md"
                fullWidth
                style={styles.option}
                onPress={() => togglePref('preferredStyle', value)}
              >
                <View style={styles.optionContent}>
                  <Text style={[styles.optionLabel, { color: prefs.preferredStyle === value ? colors.background.primary : colors.text.primary }]}>
                    {label}
                  </Text>
                  <Text style={[styles.optionDesc, { color: prefs.preferredStyle === value ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                    {desc}
                  </Text>
                </View>
              </Button>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Response Time Expectation</Text>
          <View style={styles.options}>
            {RESPONSE_TIMES.map(({ value, label, desc }) => (
              <Button
                key={value}
                variant={prefs.responseTimeExpectation === value ? 'primary' : 'outline'}
                size="md"
                fullWidth
                style={styles.option}
                onPress={() => togglePref('responseTimeExpectation', value)}
              >
                <View style={styles.optionContent}>
                  <Text style={[styles.optionLabel, { color: prefs.responseTimeExpectation === value ? colors.background.primary : colors.text.primary }]}>
                    {label}
                  </Text>
                  <Text style={[styles.optionDesc, { color: prefs.responseTimeExpectation === value ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                    {desc}
                  </Text>
                </View>
              </Button>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.toggles}>
            <Button
              variant={prefs.voiceNotes ? 'primary' : 'outline'}
              size="md"
              fullWidth
              style={styles.toggle}
              onPress={() => togglePref('voiceNotes', !prefs.voiceNotes)}
            >
              <View style={styles.toggleContent}>
                <View style={[styles.toggleIcon, { backgroundColor: prefs.voiceNotes ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                  <Mic size={20} color={prefs.voiceNotes ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                </View>
                <View style={styles.toggleText}>
                  <Text style={[styles.toggleLabel, { color: prefs.voiceNotes ? colors.background.primary : colors.text.primary }]}>
                    Voice Notes
                  </Text>
                  <Text style={[styles.toggleDesc, { color: prefs.voiceNotes ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                    Send and receive voice messages
                  </Text>
                </View>
              </View>
            </Button>

            <Button
              variant={prefs.videoCalls ? 'primary' : 'outline'}
              size="md"
              fullWidth
              style={styles.toggle}
              onPress={() => togglePref('videoCalls', !prefs.videoCalls)}
            >
              <View style={styles.toggleContent}>
                <View style={[styles.toggleIcon, { backgroundColor: prefs.videoCalls ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                  <Video size={20} color={prefs.videoCalls ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                </View>
                <View style={styles.toggleText}>
                  <Text style={[styles.toggleLabel, { color: prefs.videoCalls ? colors.background.primary : colors.text.primary }]}>
                    Video Calls
                  </Text>
                  <Text style={[styles.toggleDesc, { color: prefs.videoCalls ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                    Enable video calling in matches
                  </Text>
                </View>
              </View>
            </Button>

            <Button
              variant={prefs.readReceipts ? 'primary' : 'outline'}
              size="md"
              fullWidth
              style={styles.toggle}
              onPress={() => togglePref('readReceipts', !prefs.readReceipts)}
            >
              <View style={styles.toggleContent}>
                <View style={[styles.toggleIcon, { backgroundColor: prefs.readReceipts ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                  <Eye size={20} color={prefs.readReceipts ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                </View>
                <View style={styles.toggleText}>
                  <Text style={[styles.toggleLabel, { color: prefs.readReceipts ? colors.background.primary : colors.text.primary }]}>
                    Read Receipts
                  </Text>
                  <Text style={[styles.toggleDesc, { color: prefs.readReceipts ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                    Show when messages are read
                  </Text>
                </View>
              </View>
            </Button>

            <Button
              variant={prefs.typingIndicators ? 'primary' : 'outline'}
              size="md"
              fullWidth
              style={styles.toggle}
              onPress={() => togglePref('typingIndicators', !prefs.typingIndicators)}
            >
              <View style={styles.toggleContent}>
                <View style={[styles.toggleIcon, { backgroundColor: prefs.typingIndicators ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                  <Keyboard size={20} color={prefs.typingIndicators ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
                </View>
                <View style={styles.toggleText}>
                  <Text style={[styles.toggleLabel, { color: prefs.typingIndicators ? colors.background.primary : colors.text.primary }]}>
                    Typing Indicators
                  </Text>
                  <Text style={[styles.toggleDesc, { color: prefs.typingIndicators ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                    Show when someone is typing
                  </Text>
                </View>
              </View>
            </Button>
          </View>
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
          onPress={() => router.push('/(onboarding)/discovery-prefs' as any)}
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
  section: {
    gap: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  options: {
    gap: 8,
  },
  option: {
    padding: 16,
  },
  optionContent: {},
  optionLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  optionDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  toggles: {
    gap: 8,
  },
  toggle: {
    padding: 16,
  },
  toggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: {
    flex: 1,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  toggleDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
});