import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export type NetworkState = {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  isOffline: boolean;
};

export function useNetworkStatus(): NetworkState {
  const [state, setState] = useState<NetworkState>({
    isConnected: null,
    isInternetReachable: null,
    isOffline: false,
  });

  useEffect(() => {
    let mounted = true;
    const apply = (next: { isConnected: boolean | null; isInternetReachable: boolean | null }) => {
      if (!mounted) return;
      setState({
        isConnected: next.isConnected,
        isInternetReachable: next.isInternetReachable,
        isOffline: next.isConnected === false || next.isInternetReachable === false,
      });
    };

    void NetInfo.fetch().then(apply);
    const unsubscribe = NetInfo.addEventListener(apply);
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return state;
}
