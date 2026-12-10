import { useEffect, useState } from 'react';

import { useAppStore } from './app-store';

/**
 * Zustand's persisted store hydrates asynchronously on native. The splash
 * screen stays up until preferences are available so the first paint does not
 * flash the wrong theme, language or onboarding route.
 */
export function useStoreHydration() {
  const [hydrated, setHydrated] = useState(() => useAppStore.persist.hasHydrated());

  useEffect(() => {
    const unsubscribeFinish = useAppStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    const unsubscribeStart = useAppStore.persist.onHydrate(() => {
      setHydrated(false);
    });

    return () => {
      unsubscribeFinish();
      unsubscribeStart();
    };
  }, []);

  return hydrated;
}
