import { View, Text, StyleSheet, ScrollView, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { useVerification } from '@/hooks/useVerification';
import { Button, Input } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { useState } from 'react';

export default function VerificationAppealScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { submitAppeal, isLoading } = useVerification();

  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (reason.trim().length < 10) {
      setError('Please provide more detail (at least 10 characters)');
      return;
    }

    setError(null);
    try {
      await submitAppeal(reason.trim());
      router.replace('/verification/appeal-submitted' as any);
    } catch (err: any) {
      setError(err.message || 'Failed to submit appeal');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.icon}>📝</Text>
        <Text style={styles.title}>Request Manual Review</Text>
        <Text style={styles.subtitle}>
          Our team will review your case manually. This typically takes 24-48 hours.
        </Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Why are you requesting a review?</Text>
        <Text style={styles.helpText}>
          Explain what happened during verification. For example: "The lighting was poor," "My ID has a small scratch but is valid," "The face match failed but it's definitely me."
        </Text>

        <Input
          label="Reason for appeal"
          placeholder="Describe what happened..."
          value={reason}
          onChangeText={setReason}
          multiline
          numberOfLines={6}
          error={error}
          helperText={`${reason.length}/1000 characters`}
          autoFocus
        />
      </Card>

      <Card style={styles.infoCard}>
        <Text style={styles.infoTitle}>What happens next?</Text>
        <View style={styles.infoList}>
          <InfoItem text="Our team reviews your case within 24-48 hours" />
          <InfoItem text="You'll receive a notification with the outcome" />
          <InfoItem text="If approved, you'll get full access immediately" />
          <InfoItem text="If denied, you can retry verification after 7 days" />
        </View>
      </Card>

      <Button
        title="Submit Appeal"
        onPress={handleSubmit}
        loading={isLoading}
        fullWidth
        size="lg"
        variant="primary"
        disabled={reason.trim().length < 10}
      />

      <Button
        title="Back to Retry"
        onPress={() => router.back()}
        fullWidth
        variant="ghost"
      />
    </ScrollView>
  );
}

function InfoItem({ text }: { text: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.infoItem}>
      <View style={[styles.infoDot, { backgroundColor: theme.colors.primary }]} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 8,
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F5',
    fontFamily: 'Geist_700Bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#B0B0B0',
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 8,
    fontFamily: 'Inter_400Regular',
  },
  card: {
    // Card component handles styling
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  helpText: {
    fontSize: 13,
    color: '#888888',
    lineHeight: 20,
    marginBottom: 12,
    fontFamily: 'Inter_400Regular',
  },
  infoCard: {
    backgroundColor: '#1A1A1A',
    borderColor: '#BB86FC',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#BB86FC',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 12,
  },
  infoList: {
    gap: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#B0B0B0',
    fontFamily: 'Inter_400Regular',
  },
});