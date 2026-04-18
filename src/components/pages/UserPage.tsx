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

      const fetchAll = async (queryPtr: any) => {
        let cursor: string | null = null;
        const allResults: Record<string, any> = {};
        while (true) {
          const result: any = await convex.query(queryPtr, { cursor });
          for (const record of result.page) {
            const { _id, ownerId, ...rest } = record;
            allResults[_id] = rest;
          }
          if (result.isDone) {
            break;
          }
          cursor = result.continueCursor;
        }
        return allResults;
      };

      const [connections, tasks, projects, activities, extensions] =
        await Promise.all([
          fetchAll(api.user.export.connections),
          fetchAll(api.user.export.tasks),
          fetchAll(api.user.export.projects),
          fetchAll(api.user.export.activities),
          fetchAll(api.user.export.extensions),
        ]);

      const data: TrickleJsonFile = {
        connections,
        tasks,
        projects,
        activities,
        extensions,
      };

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
