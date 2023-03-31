import { useEffect } from 'react';
import { useAuthedUser } from '../hooks/auth';
import { useConnectionState } from '../hooks/connection';
import s from './AppBar.module.css';
import { useSavingState } from './providers/SavingStateProvider';
import { Link } from './ui/Link';

export interface AppBarProps {
  // nothing here yet
}

export function AppBar({ }: AppBarProps) {
  const { user, isDeveloper } = useAuthedUser();
  const email = user.email ?? 'unknown user';
  const isSaving = useSavingState();
  const { failed: connectionProblem, details } = useConnectionState();
  const notConnected = connectionProblem || (details.polled && (!details.polled.isWebSocketConnected || !details.polled.onLine));

  return <header className={s.AppBar}>
    <strong className={s.title}>Trickle</strong>
    <span>
      {notConnected && <span title='Connection problem'>❌</span>}
      {isSaving && <span title='Saving...'>🤔</span>}
      {isDeveloper && <Link className={s.link} href='https://todoist.com/add?project_id=2301528574' target='_blank'>💬</Link>}
      <Link className={s.link} href='/app/user'>{email}</Link>
    </span>
  </header>
}
