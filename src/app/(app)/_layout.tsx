import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

export default function AppLayout() {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="play/index" />
      <Stack.Screen name="play/[id]" />
      <Stack.Screen name="music/index" />
      <Stack.Screen name="voices/index" />
      <Stack.Screen name="sports/index" />
      <Stack.Screen name="market/index" />
      <Stack.Screen name="market/[id]" />
      <Stack.Screen name="market/cart" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="study/[subjectId]" />
      <Stack.Screen name="study/lesson/[lessonId]" />
      <Stack.Screen name="library" />
      <Stack.Screen name="watchlist" />
      <Stack.Screen name="downloads" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="settings/index" />
      <Stack.Screen name="settings/playback" />
      <Stack.Screen name="settings/notifications" />
      <Stack.Screen name="settings/accessibility" />
      <Stack.Screen name="settings/privacy" />
      <Stack.Screen name="settings/language" />
      <Stack.Screen name="settings/account" />
      <Stack.Screen name="settings/about" />
      <Stack.Screen name="settings/data" />
      <Stack.Screen name="creator/index" />
      <Stack.Screen name="creator/upload" options={{ presentation: 'modal' }} />
      <Stack.Screen name="creator/analytics" />
      <Stack.Screen name="legal/[doc]" />
    </Stack>
  );
}
