import { Alert as ReachAlert } from '@reach/alert';

export interface Alert {
  kind: 'success' | 'info' | 'warn' | 'error';
  timestamp: number;
  message: string;
}

export interface AlertsProps {
  alerts: Alert[];
}

export function Alerts({ alerts }: AlertsProps) {
  return (
    <ol style={{ position: 'fixed', right: 10, top: 60 }}>
      {alerts.map((a, i) => (
        <li key={i} data-alert-kind={a.kind} className="t-card">
          <ReachAlert>{`${emoji(a.kind)} ${a.message}`}</ReachAlert>
        </li>
      ))}
    </ol>
  );
}

function emoji(kind: Alert['kind']): string {
  if (kind === 'error') {
    return '🚨';
  } else if (kind === 'warn') {
    return '⚠';
  } else if (kind === 'success') {
    return '✅';
  } else {
    // info
    return 'ℹ';
  }
}
