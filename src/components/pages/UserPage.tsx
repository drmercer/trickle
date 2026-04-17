import { useConvex } from 'convex/react';
import { useAuthedUser } from '../../hooks/auth';
import { DebugLinks } from '../DebugLinks';
import { Button } from '../ui/Button';
import { Link } from '../ui/Link';
import { api } from '../../../convex/_generated/api';

export function UserPage() {
  const { user, isDeveloper, logOut } = useAuthedUser();
  const convex = useConvex();

  const onExport = async () => {
    try {
      const data = await convex.query(api.user.export.default, {});
      const handle = await window.showSaveFilePicker({
        suggestedName: 'trickle-export.json',
        types: [
          {
            description: 'JSON Files',
            accept: {
              'application/json': ['.json'],
            },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(JSON.stringify(data, null, 2));
      await writable.close();
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      console.error('Failed to export data', err);
      alert('Failed to export data');
    }
  };

  return (
    <div>
      <div>
        You are logged in as <strong>{user.email || 'unknown'}</strong>
      </div>
      <div>
        <Button onClick={logOut}>Log out</Button>
        <Button onClick={() => window.location.reload()}>Reload</Button>
        <Button onClick={onExport}>Export data</Button>
      </div>
      {isDeveloper && (
        <div>
          <DebugLinks />
        </div>
      )}
      <Link href="/app/connections">Manage connections</Link>
    </div>
  );
}
