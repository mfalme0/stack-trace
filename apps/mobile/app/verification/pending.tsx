import { View, Text, StyleSheet, ActivityIndicator, Linking } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useVerification } from '@/hooks/useVerification';
import { Button, Card } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';

export default function VerificationPendingScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { fetchStatus, retryVerification, isLoading } = useVerification();
  const { providerUrl } = useLocalSearchParams<{ providerUrl?: string }>();

  const [isChecking, setIsChecking] = useState(false);
  const [providerUrlState, setProviderUrlState] = useState<string | null>(null);

  useEffect(() => {
    if (providerUrl) {
      setProviderUrlState(decodeURIComponent(providerUrl));
    }
  }, [providerUrl]);

  useEffect(() => {
    // Check status periodically
    const checkStatus = async () => {
      setIsChecking(true);
      await fetchStatus();
      setIsChecking(false);
    };

    checkStatus();

    const interval = setInterval(checkStatus, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const handleOpenProvider = () => {
    if (providerUrlState) {
      Linking.openURL(providerUrlState);
    }
  };

  const handleRetry = async () => {
    // TODO: Get session ID from verification store
    // await retryVerification(sessionId);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color={theme.colors.primary} style={styles.spinner} />

        <Text style={styles.title}>Verification in Progress</Text>
        <Text style={styles.subtitle}>
          We're securely verifying your identity. This usually takes 2-5 minutes.
        </Text>

        <Card style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: theme.colors.primary }]} />
            <Text style={styles.statusText}>Identity check started</Text>
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: theme.colors.outline }]} />
            <Text style={styles.statusTextPending}>Document verification</Text>
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: theme.colors.outline }]} />
            <Text style={styles.statusTextPending}>Liveness check</Text>
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: theme.colors.outline }]} />
            <Text style={styles.statusTextPending}>Face match</Text>
          </View>
        </Card>

        {providerUrlState && (
          <Button
            title="Open Verification App"
            onPress={handleOpenProvider}
            variant="secondary"
            fullWidth
            leftIcon={<Text style={{ fontSize: 18 }}>📱</Text>}
          />
        )}

        <Button
          title="Check Status Now"
          onPress={async () => {
            await fetchStatus();
          }}
          loading={isChecking}
          variant="outline"
          fullWidth
        />

        <Text style={styles.helpText}>
          Having trouble?{' '}
          <Text
            style={[styles.helpLink, { color: theme.colors.primary }]}
            onPress={handleRetry}
          >
            Retry verification
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    gap: 24,
    maxWidth: 400,
  },
  spinner: {
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F5',
    fontFamily: 'Geist_700Bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#B0B0B0',
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: 'Inter_400Regular',
  },
  statusCard: {
    width: '100%',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 15,
    color: '#F5F5F5',
    fontFamily: 'Inter_500Medium',
  },
  statusTextPending: {
    fontSize: 15,
    color: '#888888',
    fontFamily: 'Inter_400Regular',
  },
  helpText: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
  helpLink: {
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});