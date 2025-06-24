import { useEffect, useState } from 'react';
import { useAuthedUser } from '../hooks/auth';
import { useNetworkState } from '../hooks/network';
import { Link } from './ui/Link';
import { Modal } from './ui/Modal';
import { usePrefersDarkMode } from '../hooks/darkmode';
import { UnstyledButton } from './ui/UnstyledButton';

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
    <header>
      {conn.failed && (
        <UnstyledButton onClick={() => setShowFailureDetails((show) => !show)}>
          Network offline :(
        </UnstyledButton>
      )}
      <div>
        {isDeveloper && (
          <button
            onClick={() =>
              window.open(
                `https://todoist.com/add?project_id=2301528574&theme=${
                  darkMode ? '11' : '7'
                }`,
                '_blank',
              )
            }
            aria-label="Feedback"
          >
            💬
          </button>
        )}
        <Link href="/app/history" ariaLabel="Activity log">
          📜
        </Link>
        <Link href="/app/user" ariaLabel="User account">
          👤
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
