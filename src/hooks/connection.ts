import { useAuth0 } from "@auth0/auth0-react";
import { ConvexReactClient, useConvexAuth } from "convex/react";
import { useEffect, useState } from "react";
import { API } from "../../convex/_generated/api";
import { useConvex } from "../../convex/_generated/react";
import { useSavingState } from "../components/providers/SavingStateProvider";

export interface ConnectionState {
  failed: boolean,
  stuckSaves: boolean,
  auth0: {
    isLoading: boolean
    isAuthenticated: boolean
  }
  convex: {
    isLoading: boolean
    isAuthenticated: boolean
  }
  polled: null | {
    onLine: boolean
    // from Convex's connectionState()
    hasInflightRequests: boolean
    isWebSocketConnected: boolean
  }
}

function pollConnectionState(convex: ConvexReactClient<API>) {
  const polled: ConnectionState['polled'] = {
    ...convex.connectionState(),
    onLine: navigator.onLine,
  };
  return JSON.stringify(polled);
}

export function useConnectionState(): ConnectionState {
  const [stuckSaves, setStuckSaves] = useState(false);
  const auth0 = useAuth0();
  const convexAuth = useConvexAuth();

  const convex = useConvex();
  const [connectionState, setConnectionState] = useState("null");

  useEffect(() => {
    function poll() {
      setConnectionState(pollConnectionState(convex));
    }
    const interval = setInterval(poll, 1000);
    return () => clearInterval(interval);
  })

  // watchdog for pending saves taking too long
  const pendingSaves = useSavingState();
  useEffect(() => {
    if (pendingSaves) {
      const timeout = setTimeout(() => {
        setConnectionState(pollConnectionState(convex));
        setStuckSaves(true);
      }, 5_000);
      return () => clearTimeout(timeout);
    } else {
      setStuckSaves(false);
    }
  }, [pendingSaves, convex]);

  const polled = JSON.parse(connectionState);

  return {
    failed: stuckSaves || (polled && (!polled.isWebSocketConnected || !polled.onLine)) || false,
    stuckSaves,
    auth0,
    convex: convexAuth,
    polled,
  }
}
