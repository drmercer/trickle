import { useEffect, useState } from 'react';
import { useAuthedUser } from '../hooks/auth';
import { useNetworkState } from '../hooks/network';
import s from './AppBar.module.css';
import { Link } from './ui/Link';
import { Modal } from './ui/Modal';
import { usePrefersDarkMode } from '../hooks/darkmode';
import { UnstyledButton } from './ui/UnstyledButton';
import SlAvatar from '@shoelace-style/shoelace/dist/react/avatar/index';
import SlIconButton from '@shoelace-style/shoelace/dist/react/icon-button/index';

export interface AppBarProps {
  // nothing here yet
}

export function AppBar({}: AppBarProps) {
  const { user, isDeveloper } = useAuthedUser();
  const email = user.email ?? 'unknown user';
  const conn = useNetworkState();
  const [showFailureDetails, setShowFailureDetails] = useState(false);
  const darkMode = usePrefersDarkMode();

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
        {isDeveloper && (
          <SlIconButton
            name="chat-right-dots"
            label="Feedback"
            href={`https://todoist.com/add?project_id=2301528574&theme=${
              darkMode ? '11' : '7'
            }`}
            target="_blank"
          />
        )}
        <Link className={s.link} href="/app/user">
          <SlAvatar label="User settings" />
        </Link>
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
    </header>
  );
}
