import { useCallback } from 'react';
import { useRouter } from 'expo-router';

import { useAppStore } from '@/store/app-store';

/**
 * Returns the screen an authenticated user should land on. Onboarding takes
 * priority so a new account is never dropped into the app before the profile
 * step is complete.
 */
export function useAuthCompletion(from?: string) {
  const router = useRouter();

  return useCallback(() => {
    const onboardingComplete = useAppStore.getState().onboardingComplete;
    if (from === 'onboarding' || !onboardingComplete) {
      router.replace('/(onboarding)/complete');
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(app)/(tabs)');
  }, [from, router]);
}
