import { useEffect, useState } from 'react';
import { useAuthedUser } from '../hooks/auth';
import { useNetworkState } from '../hooks/network';
import s from './AppBar.module.css';
import { Button } from './ui/Button';
import { Link } from './ui/Link';
import { Modal } from './ui/Modal';
import { AddTaskView } from './newtask/AddTaskView';
import { useHotkey } from '../hooks/hotkeys';
import { usePrefersDarkMode } from '../hooks/darkmode';
import { UnstyledButton } from './ui/UnstyledButton';

export interface AppBarProps {
  // nothing here yet
}

export function AppBar({}: AppBarProps) {
  const { user, isDeveloper } = useAuthedUser();
  const email = user.email ?? 'unknown user';
  const conn = useNetworkState();
  const [atmVisible, setAtmVisible] = useState(false);
  const [showFailureDetails, setShowFailureDetails] = useState(false);
  const darkMode = usePrefersDarkMode();

  useHotkey('Ctrl+.', () => setAtmVisible(true));

  useEffect(() => {
    if (conn.failed) {
      document.body.classList.add('networkerror');
      return () => document.body.classList.remove('networkerror');
    }
  }, [conn]);

  return (
    <header className={s.AppBar}>
      {conn.failed && (
        <UnstyledButton
          className={s.networkproblembar}
          onClick={() => setShowFailureDetails((show) => !show)}
        >
          Network offline :(
        </UnstyledButton>
      )}
      <div className={s.appbar}>
        <strong className={s.title}>Trickle</strong>
        <span>
          <Button compact invert onClick={() => setAtmVisible(true)}>
            Add for later
          </Button>
          &nbsp;
          {isDeveloper && (
            <Link
              className={s.link}
              href={`https://todoist.com/add?project_id=2301528574&theme=${
                darkMode ? '11' : '7'
              }`}
              target="_blank"
            >
              💬
            </Link>
          )}
          <Link className={s.link} href="/app/user">
            {email}
          </Link>
        </span>
      </div>
      <Modal
        open={showFailureDetails}
        onEscape={() => setShowFailureDetails(false)}
      >
        <h1>Network offline</h1>
        <p>A connection problem happened :(</p>
        <p>Please refresh the page</p>
        <details>
          <summary>Connection details</summary>
          <pre>{JSON.stringify(conn, null, 2)}</pre>
        </details>
      </Modal>
      <Modal open={atmVisible} onEscape={() => setAtmVisible(false)}>
        <AddTaskView />
      </Modal>
    </header>
  );
}
