import { useMemo } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useReducedMotion } from 'react-native-reanimated';

import { useAppStore } from '@/store/app-store';

export function useMotionPreference() {
  const systemReduced = useReducedMotion();
  const preference = useAppStore((state) => state.accessibility.reduceMotion);

  if (preference === 'always') return true;
  if (preference === 'never') return false;
  return systemReduced;
}

export function useHaptics() {
  const enabled = useAppStore((state) => state.accessibility.haptics);

  return useMemo(() => {
    const run = (task: () => Promise<void>) => {
      if (!enabled || Platform.OS === 'web') return;
      void task().catch(() => undefined);
    };

    return {
      selection: () => run(() => Haptics.selectionAsync()),
      light: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
      medium: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
      success: () =>
        run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
      warning: () =>
        run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
      error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
    };
  }, [enabled]);
}
