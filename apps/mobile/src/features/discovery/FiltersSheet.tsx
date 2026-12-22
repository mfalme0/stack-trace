import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TextInput, Slider } from 'react-native';
import { Button } from '@stack-trace/design-system';
import { ArrowLeft, Users, MapPin, Shield, SlidersHorizontal, X, Check } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { discoveryPreferencesFormSchema, type DiscoveryPreferencesForm } from '@stack-trace/validation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiClient } from '@/api/client';
import { useState } from 'react';

interface FiltersSheetProps {
  onClose: () => void;
  initialPreferences?: DiscoveryPreferencesForm;
}

const INTENTIONS = [
  { value: 'long_term', label: 'Long-term relationship' },
  { value: 'short_term', label: 'Short-term dating' },
  { value: 'casual', label: 'Casual connection' },
  { value: 'friendship', label: 'Friendship first' },
  { value: 'exploring', label: 'Still exploring' },
] as const;

export function FiltersSheet({ onClose, initialPreferences }: FiltersSheetProps) {
  const { colors, spacing, typography } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<DiscoveryPreferencesForm>({
    resolver: zodResolver(discoveryPreferencesFormSchema),
    defaultValues: initialPreferences || {
      minimum_age: 18,
      maximum_age: 100,
      max_distance: 50,
      relationship_intentions: [],
      location_mode: 'approximate',
    },
  });

  const intentions = watch('relationship_intentions') || [];
  const minAge = watch('minimum_age') || 18;
  const maxAge = watch('maximum_age') || 100;
  const maxDistance = watch('max_distance') || 50;

  const toggleIntention = (value: string) => {
    const updated = intentions.includes(value)
      ? intentions.filter((i) => i !== value)
      : [...intentions, value];
    setValue('relationship_intentions', updated);
  };

  const handleSave = async (data: DiscoveryPreferencesForm) => {
    setIsSubmitting(true);
    try {
      await apiClient.patch('/me', { discoveryPreferences: data });
      onClose();
    } catch (err) {
      console.error('Failed to save preferences:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    reset({
      minimum_age: 18,
      maximum_age: 100,
      max_distance: 50,
      relationship_intentions: [],
      location_mode: 'approximate',
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Button
          variant="ghost"
          size="sm"
          onPress={onClose}
          accessibilityLabel="Close filters"
          leftIcon={<X size={20} color={colors.text.secondary} strokeWidth={2} />}
        >
          <Text style={styles.closeText}>Close</Text>
        </Button>
        <Text style={styles.title}>Discovery Filters</Text>
        <Button
          variant="ghost"
          size="sm"
          onPress={handleReset}
          accessibilityLabel="Reset filters"
          rightIcon={<ArrowLeft size={20} color={colors.accent.primary} strokeWidth={2} />}
        >
          <Text style={styles.resetText}>Reset</Text>
        </Button>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Age Range</Text>
          <View style={styles.rangeRow}>
            <View style={styles.rangeItem}>
              <Text style={styles.rangeLabel}>Min</Text>
              <Text style={styles.rangeValue}>{minAge}</Text>
            </View>
            <View style={styles.rangeItem}>
              <Text style={styles.rangeLabel}>Max</Text>
              <Text style={styles.rangeValue}>{maxAge}</Text>
            </View>
          </View>
          <View style={styles.sliderContainer}>
            <View style={styles.sliderTrack}>
              <View
                style={[
                  styles.sliderFill,
                  {
                    width: `${((minAge - 18) / 82) * 100}%`,
                    backgroundColor: 'transparent',
                  },
                ]}
              />
              <View
                style={[
                  styles.sliderFill,
                  {
                    left: `${((minAge - 18) / 82) * 100}%`,
                    width: `${((maxAge - minAge) / 82) * 100}%`,
                    backgroundColor: colors.accent.primary,
                  },
                ]}
              />
            </View>
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>18</Text>
              <Text style={styles.sliderLabel}>100</Text>
            </View>
          </View>
          <View style={styles.sliderInputs}>
            <Controller
              control={control}
              name="minimum_age"
              rules={{
                min: 18,
                max: maxAge,
              }}
              render={({ field }) => (
                <View style={styles.sliderInput}>
                  <Text style={styles.sliderInputLabel}>Min Age</Text>
                  <TextInput
                    {...field}
                    value={String(field.value ?? 18)}
                    onChangeText={(v) => field.onChange(Math.min(Math.max(parseInt(v) || 18, 18), maxAge))}
                    style={styles.sliderInputField}
                    keyboardType="numeric"
                    accessibilityLabel="Minimum age"
                    placeholder="18"
                  />
                </View>
              )}
            />
            <Controller
              control={control}
              name="maximum_age"
              rules={{
                min: minAge,
                max: 100,
              }}
              render={({ field }) => (
                <View style={styles.sliderInput}>
                  <Text style={styles.sliderInputLabel}>Max Age</Text>
                  <TextInput
                    {...field}
                    value={String(field.value ?? 100)}
                    onChangeText={(v) => field.onChange(Math.min(Math.max(parseInt(v) || 100, minAge), 100))}
                    style={styles.sliderInputField}
                    keyboardType="numeric"
                    accessibilityLabel="Maximum age"
                    placeholder="100"
                  />
                </View>
              )}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Maximum Distance</Text>
          <View style={styles.distanceContainer}>
            <View style={styles.distanceValue}>
              <Text style={[styles.distanceNumber, { color: colors.accent.primary }]}>
                {maxDistance}
              </Text>
              <Text style={styles.distanceUnit}>km</Text>
            </View>
            <Controller
              control={control}
              name="max_distance"
              rules={{
                min: 1,
                max: 500,
              }}
              render={({ field }) => (
                <Slider
                  {...field}
                  value={field.value ?? 50}
                  onValueChange={(v) => field.onChange(Math.round(v))}
                  minimumValue={1}
                  maximumValue={500}
                  step={1}
                  minimumTrackTintColor={colors.accent.primary}
                  maximumTrackTintColor={colors.border.primary}
                  thumbTintColor={colors.accent.primary}
                  style={styles.slider}
                  accessibilityLabel="Maximum distance in kilometers"
                />
              )}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Relationship Intentions</Text>
          <View style={styles.chipsContainer}>
            {INTENTIONS.map(({ value, label }) => (
              <Button
                key={value}
                variant={intentions.includes(value) ? 'primary' : 'outline'}
                size="sm"
                style={styles.chip}
                onPress={() => toggleIntention(value)}
              >
                <Text
                  style={{
                    color: intentions.includes(value) ? colors.background.primary : colors.text.primary,
                  }}
                >
                  {label}
                </Text>
              </Button>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location Mode</Text>
          <View style={styles.optionsContainer}>
            {([
              { value: 'approximate', label: 'Approximate', desc: 'Show general area (recommended)' },
              { value: 'manual', label: 'Manual', desc: 'Set a specific location' },
              { value: 'disabled', label: 'Disabled', desc: 'Hide my location entirely' },
            ] as const).map(({ value, label, desc }) => (
              <Button
                key={value}
                variant={watch('location_mode') === value ? 'primary' : 'outline'}
                size="md"
                fullWidth
                style={styles.option}
                onPress={() => setValue('location_mode', value)}
              >
                <View style={styles.optionContent}>
                  <Text
                    style={{
                      color: watch('location_mode') === value ? colors.background.primary : colors.text.primary,
                    }}
                  >
                    {label}
                  </Text>
                  <Text
                    style={{
                      color: watch('location_mode') === value
                        ? 'rgba(255,255,255,0.8)'
                        : colors.text.tertiary,
                    }}
                  >
                    {desc}
                  </Text>
                </View>
                {watch('location_mode') === value && (
                  <Check size={20} color={colors.background.primary} strokeWidth={2.5} />
                )}
              </Button>
            ))}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            variant="outline"
            size="lg"
            fullWidth
            onPress={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
            onPress={handleSubmit(handleSave)}
          >
            Apply Filters
          </Button>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#B0B0B0',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F5F5F5',
  },
  resetText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#BB86FC',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rangeItem: {
    alignItems: 'center',
  },
  rangeLabel: {
    fontSize: 12,
    color: '#808080',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rangeValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F5',
    marginTop: 4,
  },
  sliderContainer: {
    marginTop: 8,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: '#2A2A2A',
    borderRadius: 2,
    overflow: 'hidden',
    position: 'relative',
  },
  sliderFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    height: '100%',
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#808080',
  },
  sliderInputs: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  sliderInput: {
    flex: 1,
    gap: 4,
  },
  sliderInputLabel: {
    fontSize: 12,
    color: '#808080',
  },
  sliderInputField: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#F5F5F5',
  },
  distanceContainer: {
    gap: 12,
  },
  distanceValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  distanceNumber: {
    fontSize: 32,
    fontWeight: '700',
  },
  distanceUnit: {
    fontSize: 16,
    color: '#808080',
    marginBottom: 4,
  },
  slider: {
    height: 40,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  optionsContainer: {
    gap: 8,
  },
  option: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionContent: {
    flex: 1,
    gap: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    paddingBottom: 20,
  },
});