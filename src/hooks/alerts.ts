import { useCallback, useState } from "react";
import { Alert } from "../components/Alerts";

export type ShowAlert = (message: string, kind?: Alert['kind']) => void;

const AlertLifespan = 3000;

export function useAlerts(): [alerts: Alert[], showAlert: ShowAlert] {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const showAlert: ShowAlert = useCallback((message: string, kind: Alert['kind'] = 'error') => {
    const timestamp = Date.now();
    // Add the alert now
    setAlerts(as => as.concat([{
      kind,
      timestamp,
      message,
    }]));
    // Remove the alert after {AlertLifespan} millis
    setTimeout(() => {
      setAlerts(as => as.filter(a => a.timestamp !== timestamp));
    }, AlertLifespan)
  }, [setAlerts]);

  return [alerts, showAlert];
}
