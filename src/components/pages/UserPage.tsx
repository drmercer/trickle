import { useAuthedUser, useAuthState } from '../../hooks/auth';
import { DebugLinks } from '../DebugLinks';
import { Button } from '../ui/Button';
import { Link } from '../ui/Link';
import { useExportData } from '../../hooks/export';

export function UserPage() {
  const { user, isDeveloper, logOut } = useAuthedUser();
  const { logIn } = useAuthState();
  const exportData = useExportData();

  const onExport = async () => {
    try {
      if (!user) {
        logIn({ newTab: true });
        return;
      }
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

      const data = await exportData();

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
      {user ? (
        <div>
          You are logged in as <strong>{user.email || 'unknown'}</strong>
        </div>
      ) : (
        <div>You are not logged in</div>
      )}
      <div>
        {user && <Button onClick={logOut}>Log out</Button>}
        <Button onClick={() => window.location.reload()}>Reload</Button>
        <Button onClick={onExport}>Export Convex data</Button>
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
