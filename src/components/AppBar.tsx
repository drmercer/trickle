import { useEffect, useState } from 'react';
import { useAuthedUser } from '../hooks/auth';
import { useNetworkState } from '../hooks/network';
import { Modal } from './ui/Modal';
import { usePrefersDarkMode } from '../hooks/darkmode';
import { UnstyledButton } from './ui/UnstyledButton';
import { HistoryPage } from './pages/HistoryPage';
import { UserPage } from './pages/UserPage';

export interface AppBarProps {
  // nothing here yet
}

export function AppBar({}: AppBarProps) {
  const { isDeveloper } = useAuthedUser();
  const conn = useNetworkState();
  const [showFailureDetails, setShowFailureDetails] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const darkMode = usePrefersDarkMode();

  useEffect(() => {
    if (conn.failed) {
      document.body.classList.add('networkerror');
      return () => document.body.classList.remove('networkerror');
    }
  }, [conn]);

  return (
    <header>
      <h1>Trickle</h1>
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
        <button onClick={() => setShowHistory(true)} aria-label="Activity log">
          📜
        </button>
        <button onClick={() => setShowAccount(true)} aria-label="User account">
          👤
        </button>
        <Modal
          open={showFailureDetails}
          onEscape={() => setShowFailureDetails(false)}
        >
          <h2>Network offline</h2>
          <p>A connection problem happened :(</p>
          <p>Please refresh the page</p>
          <details>
            <summary>Connection details</summary>
            <pre>{JSON.stringify(conn, null, 2)}</pre>
          </details>
        </Modal>
        <Modal open={showHistory} onEscape={() => setShowHistory(false)}>
          {showHistory && <HistoryPage />}
        </Modal>
        <Modal open={showAccount} onEscape={() => setShowAccount(false)}>
          <UserPage />
        </Modal>
      </div>
    </header>
  );
}
