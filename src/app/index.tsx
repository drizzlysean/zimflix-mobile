import { Redirect } from 'expo-router';

import { useAppStore } from '@/store/app-store';

export default function Index() {
  const onboardingComplete = useAppStore((state) => state.onboardingComplete);

  return (
    <Redirect
      href={onboardingComplete ? '/(app)/(tabs)' : '/(onboarding)/welcome'}
    />
  );
}
