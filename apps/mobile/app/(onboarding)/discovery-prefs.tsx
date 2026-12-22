import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@stack-trace/design-system';
import { ArrowLeft, Users, MapPin, Shield, Heart, MessageSquare, Compass, Search } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { discoveryPreferencesSchema, type DiscoveryPreferencesInput } from '@stack-trace/validation';
import { api } from '@/api/client';
import { useState } from 'react';

const INTENTIONS = [
  { value: 'long_term', label: 'Long-term relationship' },
  { value: 'short_term', label: 'Short-term dating' },
  { value: 'casual', label: 'Casual connection' },
  { value: 'friendship', label: 'Friendship first' },
  { value: 'exploring', label: 'Still exploring' },
] as const;

const SHOW_ME_OPTIONS = [
  { value: 'everyone', label: 'Everyone', desc: 'All verified users can see me' },
  { value: 'verified_only', label: 'Verified only', desc: 'Only verified users can see me' },
  { value: 'matches_only', label: 'Matches only', desc: 'Only my matches can see me' },
] as const;

export default function DiscoveryPrefsScreen() {
  const { colors, spacing, typography } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefs, setPrefs] = useState<DiscoveryPreferencesInput>({
    ageRange: { min: 18, max: 99 },
    distanceKm: 50,
    intentions: [],
    interests: [],
    values: [],
    verifiedOnly: true,
    showMeTo: 'everyone',
  });

  const updatePrefs = (updates: Partial<DiscoveryPreferencesInput>) => {
    setPrefs((prev) => ({ ...prev, ...updates }));
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    try {
      await api.patch('/me', { discoveryPreferences: prefs });
      router.push('/(onboarding)/accessibility' as any);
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
            <View style={[styles.progressFill, { width: '66.66%' }]} />
          </View>
          <Text style={styles.progressText}>Step 8 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Discovery Preferences
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Who you'd like to meet and who can find you.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Age Range</Text>
          <View style={styles.rangeInputs}>
            <Input
              label="Minimum Age"
              placeholder="18"
              keyboardType="numeric"
              value={String(prefs.ageRange.min)}
              onChangeText={(v) => updatePrefs({ ageRange: { ...prefs.ageRange, min: parseInt(v) || 18 } })}
              leftIcon={<Users size={20} color={colors.text.tertiary} strokeWidth={2} />}
            />
            <Input
              label="Maximum Age"
              placeholder="99"
              keyboardType="numeric"
              value={String(prefs.ageRange.max)}
              onChangeText={(v) => updatePrefs({ ageRange: { ...prefs.ageRange, max: parseInt(v) || 99 } })}
              leftIcon={<Users size={20} color={colors.text.tertiary} strokeWidth={2} />}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Maximum Distance</Text>
          <View style={styles.distanceContainer}>
            <Input
              label={`${prefs.distanceKm} km`}
              placeholder="50"
              keyboardType="numeric"
              value={String(prefs.distanceKm)}
              onChangeText={(v) => updatePrefs({ distanceKm: Math.min(Math.max(parseInt(v) || 1, 1), 500) })}
              leftIcon={<MapPin size={20} color={colors.text.tertiary} strokeWidth={2} />}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Relationship Intentions</Text>
          <View style={styles.options}>
            {INTENTIONS.map(({ value, label }) => (
              <Button
                key={value}
                variant={prefs.intentions.includes(value) ? 'primary' : 'outline'}
                size="sm"
                style={styles.chip}
                onPress={() => updatePrefs({
                  intentions: prefs.intentions.includes(value)
                    ? prefs.intentions.filter((i) => i !== value)
                    : [...prefs.intentions, value],
                })}
              >
                <Text style={{ color: prefs.intentions.includes(value) ? colors.background.primary : colors.text.primary }}>
                  {label}
                </Text>
              </Button>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verified Users Only</Text>
          <Button
            variant={prefs.verifiedOnly ? 'primary' : 'outline'}
            size="md"
            fullWidth
            style={styles.toggleBtn}
            onPress={() => updatePrefs({ verifiedOnly: !prefs.verifiedOnly })}
          >
            <View style={styles.toggleContent}>
              <View style={[styles.toggleIcon, { backgroundColor: prefs.verifiedOnly ? 'rgba(255,255,255,0.2)' : 'rgba(187, 134, 252, 0.15)' }]}>
                <Shield size={20} color={prefs.verifiedOnly ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
              </View>
              <Text style={[styles.toggleLabel, { color: prefs.verifiedOnly ? colors.background.primary : colors.text.primary }]}>
                {prefs.verifiedOnly ? 'Only show me verified users' : 'Show all users'}
              </Text>
            </View>
          </Button>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Visibility</Text>
          <View style={styles.options}>
            {SHOW_ME_OPTIONS.map(({ value, label, desc }) => (
              <Button
                key={value}
                variant={prefs.showMeTo === value ? 'primary' : 'outline'}
                size="md"
                fullWidth
                style={styles.option}
                onPress={() => updatePrefs({ showMeTo: value })}
              >
                <View style={styles.optionContent}>
                  <Text style={[styles.optionLabel, { color: prefs.showMeTo === value ? colors.background.primary : colors.text.primary }]}>
                    {label}
                  </Text>
                  <Text style={[styles.optionDesc, { color: prefs.showMeTo === value ? 'rgba(255,255,255,0.8)' : colors.text.tertiary }]}>
                    {desc}
                  </Text>
                </View>
              </Button>
            ))}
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
          onPress={() => router.push('/(onboarding)/accessibility' as any)}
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
  rangeInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  distanceContainer: {},
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toggleBtn: {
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
  toggleLabel: {
    fontSize: 15,
    fontWeight: '600',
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
});