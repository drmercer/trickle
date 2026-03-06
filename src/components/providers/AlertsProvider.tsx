import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { type Alert, Alerts } from '../Alerts';

export type ShowAlert = (message: string, kind?: Alert['kind']) => void;

const AlertsContext = createContext<ShowAlert | undefined>(undefined);

const AlertLifespan = 3000;

/**
 * Used for displaying errors when React fails to render
 */
export const ErrorInfoId = 'errorInfo';

export interface AlertsProviderProps {
  children: ReactNode;
}

export function AlertsProvider({ children }: AlertsProviderProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const showAlert: ShowAlert = useCallback(
    (message: string, kind: Alert['kind'] = 'error') => {
      const timestamp = Date.now();
      // Add the alert now
      setAlerts((as) =>
        as.concat([
          {
            kind,
            timestamp,
            message,
          },
        ]),
      );
      // Remove the alert after {AlertLifespan} millis, but not for error alerts
      if (kind !== 'error') {
        setTimeout(() => {
          setAlerts((as) => as.filter((a) => a.timestamp !== timestamp));
        }, AlertLifespan);
      }
    },
    [setAlerts],
  );

  // TODO move to a child provider?
  useEffect(() => {
    const listener = (e: ErrorEvent | PromiseRejectionEvent) => {
      // eslint-disable-next-line no-restricted-syntax
      const error: unknown = (e as any).error || (e as any).reason;
      console.error('Uncaught error!', error);
      showAlert('Oops, an error occurred: ' + error);
    };
    window.addEventListener('error', listener);
    window.addEventListener('unhandledrejection', listener);
    return () => {
      window.removeEventListener('error', listener);
      window.removeEventListener('unhandledrejection', listener);
    };
  }, [showAlert]);

  useEffect(() => {
    // Remove non-React error ID:
    document.getElementById(ErrorInfoId)?.remove();
  });

  return (
    <AlertsContext.Provider value={showAlert}>
      {children}
      <Alerts alerts={alerts} />
    </AlertsContext.Provider>
  );
}

export function useShowAlert(): ShowAlert {
  const showAlert = useContext(AlertsContext);
  if (!showAlert) {
    throw new Error('Not in an AlertsProvider!');
  }
  return showAlert;
}
