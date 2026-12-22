import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useVerification } from '@/hooks/useVerification';
import { Button, Card } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';

export default function VerificationIntroScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { startVerification, isLoading } = useVerification();

  const handleStartVerification = async () => {
    try {
      const { provider_url } = await startVerification();
      // Open provider URL in browser
      router.push({
        pathname: '/verification/pending',
        params: { providerUrl: provider_url },
      } as any);
    } catch (error) {
      console.error('Verification failed:', error);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Identity Verification</Text>
        <Text style={styles.subtitle}>Required to use Stack Trace</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Why verify?</Text>
        <Text style={styles.bodyText}>
          Stack Trace is a verified-adults-only platform. Every member must complete identity verification before using any dating features. This keeps the community safe and authentic.
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>What we check</Text>
        <View style={styles.checkList}>
          <CheckItem text="Government-issued ID authenticity" />
          <CheckItem text="Age eligibility (18+)" />
          <CheckItem text="Liveness check (real person)" />
          <CheckItem text="Face match (ID photo = live photo)" />
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Your privacy</Text>
        <Text style={styles.bodyText}>
          We never store your ID document images, biometric data, or legal name. Only verification results are recorded. Your identity data is processed by our verified provider and never shared with other users.
        </Text>
      </Card>

      <Button
        title="Start Verification"
        onPress={handleStartVerification}
        loading={isLoading}
        fullWidth
        size="lg"
        variant="primary"
      />

      <Text style={styles.footerText}>
        Verification is free and typically takes 2-5 minutes.
      </Text>
    </ScrollView>
  );
}

function CheckItem({ text }: { text: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.checkItem}>
      <Text style={[styles.checkIcon, { color: theme.colors.success }]}>✓</Text>
      <Text style={styles.checkText}>{text}</Text>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F5F5F5',
    fontFamily: 'Geist_700Bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#B0B0B0',
    marginTop: 4,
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
    marginBottom: 12,
  },
  bodyText: {
    fontSize: 15,
    color: '#B0B0B0',
    lineHeight: 22,
    fontFamily: 'Inter_400Regular',
  },
  checkList: {
    gap: 10,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkIcon: {
    fontSize: 18,
    fontWeight: '700',
  },
  checkText: {
    fontSize: 15,
    color: '#F5F5F5',
    fontFamily: 'Inter_400Regular',
  },
  footerText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#888888',
    marginTop: 16,
    fontFamily: 'Inter_400Regular',
  },
});