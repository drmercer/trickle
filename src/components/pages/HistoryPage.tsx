import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { LoadingPage } from './LoadingPage';
import { inflateTask } from '../../../convex/util/convextask';

export function HistoryPage() {
  const log = useQuery(api.history.queries.getRecentActivities, {})?.map(
    (a) => ({ ...a, task: inflateTask(a.task) }),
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
