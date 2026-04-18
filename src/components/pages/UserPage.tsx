import { useConvex } from 'convex/react';
import { useAuthedUser } from '../../hooks/auth';
import { DebugLinks } from '../DebugLinks';
import { Button } from '../ui/Button';
import { Link } from '../ui/Link';
import { api } from '../../../convex/_generated/api';
import type { TrickleJsonFile } from '../../types/trckl';

export function UserPage() {
  const { user, isDeveloper, logOut } = useAuthedUser();
  const convex = useConvex();

  const onExport = async () => {
    try {
      if (!('showSaveFilePicker' in window)) {
        alert('Your browser does not support the File System Access API');
        return;
      }
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const envStr = import.meta.env.NODE_ENV === 'development' ? '-dev' : '';
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const handle = await window.showSaveFilePicker({
        suggestedName: `trickle-export-${dateStr}${envStr}.trckl.json`,
        types: [
          {
            description: 'JSON Files',
            accept: {
              'application/json': ['.trckl.json'],
            },
          },
        ],
      });
      alert('Starting export...');
      const data: TrickleJsonFile = await convex.query(
        api.user.export.default,
        {},
      );
      const writable = await handle.createWritable();
      await writable.write(JSON.stringify(data, null, 2));
      await writable.close();
      alert('Export complete!');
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
