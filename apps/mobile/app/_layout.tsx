import { Stack } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useVerification } from '@/hooks/useVerification';
import { AuthGuard } from '@/components/AuthGuard';
import { VerifiedGuard } from '@/components/VerifiedGuard';
import { Providers } from '@/components/Providers';
import { ThemeProvider } from '@/theme/ThemeProvider';

export default function RootLayout() {
  return (
    <Providers>
      <ThemeProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" options={{ presentation: 'modal' }} />
          <Stack.Screen name="(onboarding)" options={{ presentation: 'modal' }} />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="verification" options={{ presentation: 'modal' }} />
          <Stack.Screen name="purchases" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="profile/[userId]" />
          <Stack.Screen name="conversation/[conversationId]" />
        </Stack>
      </ThemeProvider>
    </Providers>
  );
}

// Auth route group - no guards needed
export function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // Show splash screen
  }

  if (isAuthenticated) {
    // Redirect to onboarding or tabs based on profile completion
    return null; // Navigation handled by router
  }

  return <Stack.Screen name="(auth)" />;
}

// Onboarding route group - requires auth but not verification
export function OnboardingLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return null; // Redirect handled by router
  }

  return (
    <AuthGuard>
      <Stack.Screen name="(onboarding)" />
    </AuthGuard>
  );
}

// Main tabs - requires auth AND verification
export function TabsLayout() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isVerified, isLoading: verificationLoading } = useVerification();

  if (authLoading || verificationLoading) return null;

  if (!isAuthenticated) {
    return null; // Redirect handled by router
  }

  if (!isVerified) {
    return null; // Redirect to verification flow
  }

  return (
    <VerifiedGuard>
      <Stack.Screen name="(tabs)" />
    </VerifiedGuard>
  );
}

// Verification flow - requires auth
export function VerificationLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return null; // Redirect handled by router
  }

  return (
    <AuthGuard>
      <Stack.Screen name="verification" />
    </AuthGuard>
  );
}

// Purchases - requires auth AND verification
export function PurchasesLayout() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isVerified, isLoading: verificationLoading } = useVerification();

  if (authLoading || verificationLoading) return null;

  if (!isAuthenticated || !isVerified) {
    return null; // Redirect handled by router
  }

  return (
    <VerifiedGuard>
      <Stack.Screen name="purchases" />
    </VerifiedGuard>
  );
}

// Settings - requires auth (but not necessarily verification for account settings)
export function SettingsLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return null; // Redirect handled by router
  }

  return (
    <AuthGuard>
      <Stack.Screen name="settings" />
    </AuthGuard>
  );
}

// Profile detail - requires auth AND verification
export function ProfileLayout() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isVerified, isLoading: verificationLoading } = useVerification();

  if (authLoading || verificationLoading) return null;

  if (!isAuthenticated || !isVerified) {
    return null; // Redirect handled by router
  }

  return (
    <VerifiedGuard>
      <Stack.Screen name="profile/[userId]" />
    </VerifiedGuard>
  );
}

// Conversation - requires auth AND verification
export function ConversationLayout() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isVerified, isLoading: verificationLoading } = useVerification();

  if (authLoading || verificationLoading) return null;

  if (!isAuthenticated || !isVerified) {
    return null; // Redirect handled by router
  }

  return (
    <VerifiedGuard>
      <Stack.Screen name="conversation/[conversationId]" />
    </VerifiedGuard>
  );
}