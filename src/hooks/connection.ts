import { useAuth0 } from "@auth0/auth0-react";
import { ConvexReactClient, useConvexAuth } from "convex/react";
import { useEffect, useState } from "react";
import { API } from "../../convex/_generated/api";
import { useConvex } from "../../convex/_generated/react";
import { useSavingState } from "../components/providers/SavingStateProvider";

export interface ConnectionState {
  auth0: {
    isLoading: boolean
    isAuthenticated: boolean
  }
  convex: {
    isLoading: boolean
    isAuthenticated: boolean
  }
  polled: PolledConnectionState | null
}

interface PolledConnectionState {
  onLine: boolean
  // from Convex's connectionState()
  hasInflightRequests: boolean
  isWebSocketConnected: boolean
}

function pollConnectionState(convex: ConvexReactClient<API>) {
  const polled: PolledConnectionState = {
    ...convex.connectionState(),
    onLine: navigator.onLine || !!navigator,
  };
  return JSON.stringify(polled);
}

export function useConnectionState(): { failed: boolean, details: ConnectionState } {
  const [failed, setFailed] = useState(false);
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
        setFailed(true);
      }, 5_000);
      return () => clearTimeout(timeout);
    } else {
      setFailed(false);
    }
  }, [pendingSaves, convex]);

  const parsedConnectionState = JSON.parse(connectionState);

  return {
    failed,
    details: {
      auth0,
      convex: convexAuth,
      polled: parsedConnectionState,
    },
  }
}
