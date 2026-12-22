import { ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { useVerification } from '@/hooks/useVerification';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

interface VerifiedGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function VerifiedGuard({ children, fallback }: VerifiedGuardProps) {
  const { isVerified, isLoading, fetchStatus } = useVerification();
  const router = useRouter();

  if (isLoading) {
    return fallback || (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#BB86FC" />
      </View>
    );
  }

  if (!isVerified) {
    // Redirect to verification flow
    router.replace('/verification/intro' as any);
    return null;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});