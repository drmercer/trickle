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
    <ol>
      {alerts.map((a, i) => (
        <li key={i} data-alert-kind={a.kind}>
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
