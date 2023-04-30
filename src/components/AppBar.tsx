import { useAuthedUser } from '../hooks/auth';
import { useConnectionState } from '../hooks/connection';
import s from './AppBar.module.css';
import { useSavingState } from './providers/SavingStateProvider';
import { Link } from './ui/Link';
import { Modal } from './ui/Modal';

export interface AppBarProps {
  // nothing here yet
}

export function AppBar({ }: AppBarProps) {
  const { user, isDeveloper } = useAuthedUser();
  const email = user.email ?? 'unknown user';
  const isSaving = useSavingState();
  const conn = useConnectionState();

  return <header className={s.AppBar}>
    <strong className={s.title}>Trickle</strong>
    <span>
      {conn.failed && <span title='Connection problem'>❌</span>}
      {isSaving && <span title='Saving...'>🤔</span>}
      {isDeveloper && <Link className={s.link} href='https://todoist.com/add?project_id=2301528574' target='_blank'>💬</Link>}
      <Link className={s.link} href='/app/user'>{email}</Link>
    </span>
    <Modal open={conn.failed}>
      <h1>Oops</h1>
      <p>A connection problem happened :(</p>
      <p>Please refresh the page</p>
      <details>
        <summary>Connection details</summary>
        <pre>
          {JSON.stringify(conn, null, 2)}
        </pre>
      </details>
    </Modal>
  </header>
}
