import { useEffect, useState } from 'react';
import { useSavingState } from '../components/providers/SavingStateProvider';

export interface NetworkState {
  failed: boolean;
  stuckSaves: boolean;
  polled: null | {
    onLine: boolean;
    connectionState: {
      hasInflightRequests: boolean;
      isWebSocketConnected: boolean;
    };
  };
}

function pollNetworkState() {
  const polled: NetworkState['polled'] = {
    connectionState: {
      hasInflightRequests: false,
      isWebSocketConnected: true,
    },
    onLine: navigator.onLine,
  };
  return JSON.stringify(polled);
}

export function useNetworkState(): NetworkState {
  const [stuckSaves, setStuckSaves] = useState(false);
  const [networkState, setNetworkState] = useState('null');

  useEffect(() => {
    function poll() {
      setNetworkState(pollNetworkState());
    }
    const interval = setInterval(poll, 1000);
    return () => clearInterval(interval);
  });

  // watchdog for pending saves taking too long
  const pendingSaves = useSavingState();
  useEffect(() => {
    if (pendingSaves) {
      const timeout = setTimeout(() => {
        setNetworkState(pollNetworkState());
        setStuckSaves(true);
      }, 1_500);
      return () => clearTimeout(timeout);
    } else {
      setStuckSaves(false);
    }
  }, [pendingSaves]);

  const polled = JSON.parse(networkState);

  return {
    failed: stuckSaves || (polled && !polled.onLine) || false,
    stuckSaves,
    polled,
  };
}
