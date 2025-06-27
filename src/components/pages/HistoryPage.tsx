import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { LoadingPage } from './LoadingPage';
import { inflateTask } from '../../../convex/util/convextask';
import { stringifyUserDateTime } from '../../utils/userdate';

export function HistoryPage() {
  const log = useQuery(api.history.queries.getRecentActivities, {})?.map(
    (a) => ({ ...a, task: inflateTask(a.task) }),
  );

  if (!log) {
    return <LoadingPage why="loading history"></LoadingPage>;
  }

  // Group log items by time string
  const grouped = log.reduce(
    (acc, item) => {
      const timeStr = stringifyUserDateTime(new Date(item.timestamp));
      if (!acc[timeStr]) acc[timeStr] = [];
      acc[timeStr].push(item);
      return acc;
    },
    {} as Record<string, typeof log>,
  );

  const timeGroups: [string, typeof log][] = Object.entries(grouped);

  return (
    <div>
      {log.length ? (
        <ul>
          {timeGroups.map(([timeStr, items]) => (
            <li key={timeStr}>
              <strong>{timeStr}</strong>
              <ul>
                {items.map((item) => {
                  let eventText = '';
                  if (item.type === 'task_completed') {
                    eventText = `✅ Completed: ${
                      item.task?.text ?? '(unknown task)'
                    }`;
                  } else if (item.type === 'task_added') {
                    eventText = `🆕 Added: ${
                      item.task?.text ?? '(unknown task)'
                    }`;
                  } else if (item.type === 'activeTaskChanged') {
                    eventText = `💫 Active task changed to: ${
                      item.task?.text ?? '(unknown task)'
                    }`;
                  } else {
                    eventText = `${item.type} for task ${item.taskId}`;
                  }
                  return (
                    <li key={item._id} className="t-card">
                      {eventText}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <div>No activity to display :(</div>
      )}
    </div>
  );
}
