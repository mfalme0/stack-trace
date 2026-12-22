import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useVerification } from '@/hooks/useVerification';
import { Button, Card, Input } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';

export default function VerificationRetryScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { retryVerification, isLoading: retryLoading, startVerification } = useVerification();

  const handleRetry = async () => {
    try {
      const { provider_url } = await startVerification();
      router.push({
        pathname: '/verification/pending',
        params: { providerUrl: provider_url },
      } as any);
    } catch (error) {
      console.error('Retry failed:', error);
    }
  };

  const handleAppeal = () => {
    router.push('/verification/appeal' as any);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.icon}>⚠️</Text>
        <Text style={styles.title}>Verification Unsuccessful</Text>
        <Text style={styles.subtitle}>
          We couldn't verify your identity this time. This doesn't mean you're not who you say you are — sometimes the automated checks need a second try.
        </Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Common reasons</Text>
        <View style={styles.reasonList}>
          <ReasonItem text="Blurry or glare on ID document" />
          <ReasonItem text="Poor lighting for selfie" />
          <ReasonItem text="ID document expired or damaged" />
          <ReasonItem text="Face not clearly visible in selfie" />
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>What you can do</Text>
        <View style={styles.tipList}>
          <TipItem number="1" text="Use a well-lit room (natural light is best)" />
          <TipItem number="2" text="Hold your ID flat, no glare on the photo" />
          <TipItem number="3" text="Remove glasses for the selfie" />
          <TipItem number="4" text="Make sure your whole face is in the frame" />
        </View>
      </Card>

      <Button
        title="Try Again"
        onPress={handleRetry}
        loading={retryLoading}
        fullWidth
        size="lg"
        variant="primary"
      />

      <Button
        title="Request Manual Review"
        onPress={handleAppeal}
        fullWidth
        variant="outline"
        leftIcon={<Text style={{ fontSize: 18 }}>👤</Text>}
      />

      <Text style={styles.footerText}>
        Manual review typically takes 24-48 hours. We'll notify you of the outcome.
      </Text>
    </ScrollView>
  );
}

function ReasonItem({ text }: { text: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.reasonItem}>
      <View style={[styles.reasonDot, { backgroundColor: theme.colors.warning }]} />
      <Text style={styles.reasonText}>{text}</Text>
    </View>
  );
}

function TipItem({ number, text }: { number: string; text: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.tipItem}>
      <View style={[styles.tipNumber, { backgroundColor: theme.colors.primary }]}>
        <Text style={styles.tipNumberText}>{number}</Text>
      </View>
      <Text style={styles.tipText}>{text}</Text>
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
    marginBottom: 12,
  },
  reasonList: {
    gap: 10,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reasonDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  reasonText: {
    fontSize: 15,
    color: '#F5F5F5',
    fontFamily: 'Inter_400Regular',
  },
  tipList: {
    gap: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tipNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0A0A0A',
    fontFamily: 'Inter_700Bold',
  },
  tipText: {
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