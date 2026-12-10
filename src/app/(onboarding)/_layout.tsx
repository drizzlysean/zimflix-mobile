import { Stack } from 'expo-router';

import { useStoreHydration } from '@/store/use-store-hydration';

export default function OnboardingLayout() {
  const hydrated = useStoreHydration();
  if (!hydrated) return null;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
      <Stack.Screen name="language" />
      <Stack.Screen name="interests" />
      <Stack.Screen name="account" />
      <Stack.Screen name="complete" />
    </Stack>
  );
}
