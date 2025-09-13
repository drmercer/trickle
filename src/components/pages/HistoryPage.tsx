import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { LoadingPage } from './LoadingPage';
import { stringifyUserDateTime } from '../../utils/userdate';
import { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { Doc } from '../../../convex/_generated/dataModel';
import type { ActivityEntry } from '../../types/activityentry';
type ActivityWithTask = ActivityEntry & { task: Doc<'tasks'> };

function DistractionForm({ onClose }: { onClose: () => void }) {
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const [endTime, setEndTime] = useState(now.toISOString().slice(0, 16));
  const addDistraction = useMutation(api.history.add.addDistraction);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !startTime || !endTime) {
      return;
    }
    await addDistraction({
      description,
      startTime: new Date(startTime).getTime(),
      endTime: new Date(endTime).getTime(),
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Record a Distraction</h2>
      <Input
        type="text"
        value={description}
        onInput={setDescription}
        placeholder="Description"
        required
      />
      <Input
        type="datetime-local"
        value={startTime}
        onInput={setStartTime}
        required
      />
      <Input
        type="datetime-local"
        value={endTime}
        onInput={setEndTime}
        required
      />
      <Button type="submit">Save</Button>
      <Button onClick={onClose}>Cancel</Button>
    </form>
  );
}

export function HistoryPage() {
  const log = useQuery(api.history.queries.getRecentActivities, {});
  const [showDistractionForm, setShowDistractionForm] = useState(false);

  if (showDistractionForm) {
    return <DistractionForm onClose={() => setShowDistractionForm(false)} />;
  }

  if (!log) {
    return <LoadingPage why="loading history"></LoadingPage>;
  }

  // Group log items by time string
  const grouped = log.reduce(
    (
      acc: Record<string, (ActivityEntry | ActivityWithTask)[]>,
      item: ActivityEntry | ActivityWithTask,
    ) => {
      const timeStr = stringifyUserDateTime(new Date(item.timestamp));
      if (!acc[timeStr]) acc[timeStr] = [];
      acc[timeStr].push(item);
      return acc;
    },
    {} as Record<string, (ActivityEntry | ActivityWithTask)[]>,
  );

  const timeGroups: [string, typeof log][] = Object.entries(grouped);

  return (
    <div>
      <Button onClick={() => setShowDistractionForm(true)}>
        Record Distraction
      </Button>
      {log.length ? (
        <ul>
          {timeGroups.map(([timeStr, items]) => (
            <li key={timeStr}>
              <strong>{timeStr}</strong>
              <ul>
                {items.map((item: ActivityEntry | ActivityWithTask) => {
                  let eventText = '';
                  if (item.type === 'task_completed') {
                    eventText = `✅ Completed: ${
                      'task' in item && item.task?.text
                        ? item.task.text
                        : '(unknown task)'
                    }`;
                  } else if (item.type === 'task_added') {
                    eventText = `🆕 Added: ${
                      'task' in item && item.task?.text
                        ? item.task.text
                        : '(unknown task)'
                    }`;
                  } else if (item.type === 'distraction' && item.description) {
                    const durationInMinutes = Math.round(
                      (item.duration ?? 0) / 60000,
                    );
                    eventText = `Distracted for ${durationInMinutes} minutes: ${item.description}`;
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
