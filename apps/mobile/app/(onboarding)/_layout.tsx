import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#0A0A0A' },
        gestureEnabled: false,
      }}
    >
      <Stack.Screen name="basic-profile" />
      <Stack.Screen name="photos" />
      <Stack.Screen name="about" />
      <Stack.Screen name="intentions" />
      <Stack.Screen name="interests" />
      <Stack.Screen name="values" />
      <Stack.Screen name="comm-prefs" />
      <Stack.Screen name="discovery-prefs" />
      <Stack.Screen name="accessibility" />
      <Stack.Screen name="preview" />
      <Stack.Screen name="publish" />
    </Stack>
  );
}