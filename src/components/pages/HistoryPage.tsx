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

  return (
    <div>
      {log.length ? (
        <ul>
          {log.map((item) => {
            let eventText = '';
            if (item.type === 'task_completed') {
              eventText = `Completed: ${item.task?.text ?? '(unknown task)'}`;
            } else if (item.type === 'task_added') {
              eventText = `Added: ${item.task?.text ?? '(unknown task)'}`;
            } else {
              eventText = `${item.type} for task ${item.taskId}`;
            }
            return (
              <li key={item._id} className="t-card">
                <strong>
                  {stringifyUserDateTime(new Date(item.timestamp))}
                </strong>
                {eventText}
              </li>
            );
          })}
        </ul>
      ) : (
        <div>No activity to display :(</div>
      )}
    </div>
  );
}
