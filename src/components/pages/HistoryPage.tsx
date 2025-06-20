import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { LoadingPage } from './LoadingPage';
import type { ActivityEntry } from '../../types/activityentry';

export function HistoryPage() {
  const log: ActivityEntry[] | undefined = useQuery(
    api.history.queries.getRecentActivities,
    {},
  );

  if (!log) {
    return <LoadingPage why="loading history"></LoadingPage>;
  }

  return (
    <div>
      {log.length ? (
        <ul>
          {log.map((item) => (
            <li key={item._id}>
              {item.type} for task {item.taskId} at{' '}
              {new Date(item.timestamp).toLocaleString()}{' '}
            </li>
          ))}
        </ul>
      ) : (
        <div>No activity to display :(</div>
      )}
    </div>
  );
}
