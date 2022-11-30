import { Link } from '../src/components/pres/Link';
import { useEffect, useState } from 'react';
import { getRememberedWorkspaces } from '../src/utils/rememberworkspace';

export default function Index() {
  const [workspaces, setWorkspaces] = useState<string[]>([]);

  useEffect(() => {
    setWorkspaces(getRememberedWorkspaces());
  }, []);

  return (
    <div>
      <h1>Welcome to trickle</h1>
      <p>Click the button below to create a new workspace and get started!</p>
      <Link href='/workspace/new'>New Workspace</Link>
      {!!workspaces.length && <>
        <h2>My workspaces</h2>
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
