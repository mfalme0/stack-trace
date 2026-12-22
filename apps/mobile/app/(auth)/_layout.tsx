import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#0A0A0A' },
        gestureEnabled: false,
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="signin" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="email-verify" />
      <Stack.Screen name="phone-verify" />
      <Stack.Screen name="terms" />
      <Stack.Screen name="verification-intro" />
    </Stack>
  );
}