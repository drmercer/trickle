import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { Alert, Alerts } from "../Alerts";

export type ShowAlert = (message: string, kind?: Alert['kind']) => void;

const AlertsContext = createContext<ShowAlert | undefined>(undefined);

const AlertLifespan = 3000;

export interface AlertsProviderProps {
  children: ReactNode
}

export function AlertsProvider({ children }: AlertsProviderProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const showAlert: ShowAlert = useCallback((message: string, kind: Alert['kind'] = 'error') => {
    const timestamp = Date.now();
    // Add the alert now
    setAlerts(as => as.concat([{
      kind,
      timestamp,
      message,
    }]));
    // Remove the alert after {AlertLifespan} millis, but not for error alerts
    if (kind !== 'error') {
      setTimeout(() => {
        setAlerts(as => as.filter(a => a.timestamp !== timestamp));
      }, AlertLifespan)
    }
  }, [setAlerts]);

  // TODO move to a child provider?
  useEffect(() => {
    const listener = (e: ErrorEvent | PromiseRejectionEvent) => {
      const error: unknown = (e as any).error || (e as any).reason;
      // Check for known-okay "errors" like from Convex
      if (error instanceof Error && error.name === 'AbortError' && error.message === 'The user aborted a request.') {
        console.warn(`Uncaught abort error - I think this happens when Convex runs too fast for its feet, or something`);
      } else {
        console.error('Uncaught error!', error);
        showAlert('Oops, an error occurred: ' + error);
      }
    };
    window.addEventListener('error', listener);
    window.addEventListener('unhandledrejection', listener);
    return () => {
      window.removeEventListener('error', listener);
      window.removeEventListener('unhandledrejection', listener);
    }
  }, [showAlert])

  return <AlertsContext.Provider value={showAlert}>
    {children}
    <Alerts alerts={alerts} />
  </AlertsContext.Provider>
}

export function useShowAlert(): ShowAlert {
  const showAlert = useContext(AlertsContext);
  if (!showAlert) {
    throw new Error('Not in an AlertsProvider!');
  }
  return showAlert;
}
