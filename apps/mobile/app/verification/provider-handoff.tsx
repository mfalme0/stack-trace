import { View, Text, StyleSheet, Linking, Platform, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { ExternalLink, RefreshCw, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useVerificationStatus } from '@/features/verification/hooks/useVerificationStatus';
import { useEffect, useState } from 'react';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export default function ProviderHandoffScreen() {
  const { colors, spacing, typography } = useTheme();
  const { providerUrl, openProviderUrl, retryVerification, checkStatus, isLoading } = useVerificationStatus();
  const { url } = useLocalSearchParams<{ url?: string }>();
  const [isOpening, setIsOpening] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const targetUrl = url || providerUrl;

  useEffect(() => {
    if (targetUrl && !hasOpened) {
      openProvider();
    }
  }, [targetUrl, hasOpened]);

  const openProvider = async () => {
    if (!targetUrl) return;
    setIsOpening(true);
    try {
      if (Platform.OS === 'web') {
        window.open(targetUrl, '_blank');
      } else {
        const result = await WebBrowser.openAuthSessionAsync(targetUrl, 'stacktrace://verification/callback', {
          showInRecents: true,
          preferEphemeralSession: true,
        });
        if (result.type === 'success') {
          await checkStatus();
        }
      }
      setHasOpened(true);
    } catch (error) {
      console.error('Failed to open provider:', error);
    } finally {
      setIsOpening(false);
    }
  };

  const handleManualOpen = async () => {
    if (!targetUrl) return;
    try {
      await Linking.openURL(targetUrl);
      setHasOpened(true);
    } catch (error) {
      Alert.alert('Could not open verification', 'Please check your browser and try again.');
    }
  };

  const handleRetry = async () => {
    try {
      await retryVerification();
    } catch (error) {
      console.error('Failed to retry:', error);
    }
  };

  const handleCheckStatus = async () => {
    await checkStatus();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} accessibilityLabel="Back" onPress={() => router.back()}>
          Back
        </Button>
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.iconBg}>
            <ExternalLink size={48} color={colors.accent.primary} strokeWidth={2} />
          </View>
        </View>

        <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
          Complete Verification
        </Text>

        <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
          You will be redirected to our verification provider to complete the identity check.
        </Text>

        {isOpening && (
          <View style={styles.loadingContainer}>
            <View style={styles.spinner} />
            <Text style={styles.loadingText}>Opening verification provider…</Text>
          </View>
        )}

        {!isOpening && !hasOpened && (
          <View style={styles.actionContainer}>
            <Button
              size="lg"
              fullWidth
              leftIcon={<ExternalLink size={20} color={colors.background.primary} strokeWidth={2} />}
              onPress={openProvider}
              accessibilityLabel="Open verification provider"
            >
              Open Verification Provider
            </Button>
            <Button
              variant="outline"
              size="md"
              fullWidth
              onPress={handleManualOpen}
              accessibilityLabel="Open in browser"
            >
              Open in Browser Instead
            </Button>
          </View>
        )}

        {hasOpened && (
          <View style={styles.waitingContainer}>
            <View style={styles.checkIcon}>
              <CheckCircle2 size={48} color={colors.semantic.success.primary} strokeWidth={2} />
            </View>
            <Text style={[styles.waitingTitle, { fontSize: typography['heading-md'].size, lineHeight: typography['heading-md'].lineHeight, fontWeight: typography['heading-md'].weight, color: colors.text.primary }]}>
              Verification in Progress
            </Text>
            <Text style={[styles.waitingText, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, color: colors.text.secondary }]}>
              Complete the steps in the provider window. Return here when done.
            </Text>
            <View style={styles.waitingActions}>
              <Button
                variant="outline"
                size="md"
                onPress={handleCheckStatus}
                loading={isLoading}
                leftIcon={<RefreshCw size={18} color={colors.accent.primary} strokeWidth={2} />}
              >
                I've Completed Verification
              </Button>
              <Button
                variant="ghost"
                size="md"
                onPress={handleRetry}
                leftIcon={<AlertCircle size={18} color={colors.text.secondary} strokeWidth={2} />}
              >
                Something Went Wrong
              </Button>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  header: {
    marginTop: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  iconContainer: {
    marginBottom: 8,
  },
  iconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  spinner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: 'rgba(187, 134, 252, 0.3)',
    borderTopColor: '#BB86FC',
  },
  loadingText: {
    fontSize: 14,
    color: '#B0B0B0',
  },
  actionContainer: {
    width: '100%',
    gap: 12,
    marginTop: 16,
  },
  waitingContainer: {
    alignItems: 'center',
    gap: 16,
    marginTop: 16,
  },
  checkIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingTitle: {
    textAlign: 'center',
    marginBottom: 8,
  },
  waitingText: {
    textAlign: 'center',
    marginBottom: 16,
  },
  waitingActions: {
    width: '100%',
    gap: 12,
  },
});