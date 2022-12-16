import { Link } from './pres/Link';
import { useState } from 'react';
import { AddTaskView } from './AddTaskView';
import { TaskList } from './TaskList';
import { TaskListItem } from './TaskListItem';
import { useOpenTasks, usePlannedTasks } from '../db/hooks/task';
import { isUnplanned, sid, Task } from '../types/task';
import { DebugLinks } from './DebugLinks';
import { useBumpUrgentTasksWithSoundAndNotification } from '../hooks/urgent';
import { useAuthedUser } from '../hooks/auth';

export default function PlanPage() {
  const { user } = useAuthedUser();

  useBumpUrgentTasksWithSoundAndNotification();

  const planned = usePlannedTasks();
  const unplanned = useOpenTasks()?.filter(isUnplanned);

  const cannotFocusYet = !!planned && !planned.length;

  const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);

  function setTaskIsSelected(t: Task, isSelected: boolean) {
    console.log({ t, isSelected });
    if (isSelected) {
      setSelectedTask(t);
    } else if (selectedTask === t) {
      setSelectedTask(undefined);
    }
  }

  return (
    <div>
      <p>
        You are logged in as <strong>{user?.email ?? 'unknown'}</strong>
      </p>
      <h1>
        My tasks list
      </h1>
      <Link href='/focus' disabled={cannotFocusYet}>
        Enter focus mode{cannotFocusYet && ' (add a task to your plan first)'}
      </Link>
      {/* {' | '} // TODO user grants
      <Link href='/grants'>
        Manage access grants
      </Link> */}
      {' | '}
      <DebugLinks />
      <h2>
        My plan:
      </h2>
      {planned ? <TaskList
        tasks={planned}
        selectedTask={selectedTask}
        onSelectedChange={setTaskIsSelected}
      /> : <p>Loading...</p>}
      <h2>
        Unprioritized tasks:
      </h2>
      {unplanned && planned ? <ul>
        {unplanned.map(t => (
          <li key={sid(t)}>
            <TaskListItem
              task={t}
              plannedList={planned}
              selected={t === selectedTask}
              onSelectedChange={setTaskIsSelected}
            />
          </li>
        ))}
      </ul> : <p>Loading...</p>}
      {planned && <AddTaskView currentPlan={planned} />}
    </div>
  )
}
