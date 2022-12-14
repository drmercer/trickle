import { Link } from './pres/Link';
import { useEffect, useState } from 'react';
import { getRememberedWorkspaces } from '../utils/rememberworkspace';
import { useAuthedUser } from '../hooks/auth';

export function Index() {
  const { user, logOut } = useAuthedUser();
  const [workspaces, setWorkspaces] = useState<string[]>([]);

  useEffect(() => {
    setWorkspaces(getRememberedWorkspaces());
  }, []);

  return (
    <div>
      <h1>Welcome to trickle</h1>
      <p>You are logged in as <strong>{user.name ?? 'Unknown'}</strong> <button onClick={logOut}>Log out</button></p>
      <p>🚧 Under construction 🚧</p>
      {!!workspaces.length && <>
        <h2>Legacy workspaces</h2>
        <ul>
          {workspaces.map(wid =>
            <li key={wid}>
              <Link href={'/workspace/' + wid}>
                Workspace <code>{wid}</code>
              </Link>
            </li>
          )}
        </ul>
      </>}
    </div>
  )
}
