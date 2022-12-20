import { Link } from './pres/Link';
import { useState } from 'react';
import { AddTaskView } from './AddTaskView';
import { TaskList } from './TaskList';
import { TaskListItem } from './TaskListItem';
import { useGroupedOpenTasks } from '../db/hooks/task';
import { isPlanned, isUnplanned, isUrgent, sid, Task } from '../types/task';
import { DebugLinks } from './DebugLinks';
import { useBumpUrgentTasksWithSoundAndNotification } from '../hooks/urgent';
import { useAuthedUser } from '../hooks/auth';
import { partition } from '../fn/generic/array';
import { TaskText } from './TaskText';

export interface PlanPageProps {
  parentId?: string
}

export default function PlanPage({ parentId = 'root' }: PlanPageProps) {
  const { user } = useAuthedUser();

  useBumpUrgentTasksWithSoundAndNotification();

  const groupedTasks = useGroupedOpenTasks();
  const tasks: Task[] | undefined = parentId === 'root' ? groupedTasks?.root : groupedTasks?.byParent[parentId]?.children;
  const parentTask: Task | undefined = parentId === 'root' ? undefined : groupedTasks?.byParent[parentId]?.parent;
  const planned = tasks?.filter(isPlanned);
  const unplanned = tasks?.filter(isUnplanned);
  const [scheduled, unscheduled] = unplanned ? partition(unplanned, isUrgent) : [];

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
      {' | '}
      <Link href='/grants'>
        Manage access grants
      </Link>
      {' | '}
      <DebugLinks />
      {parentTask && <>
        <h2>
          This activity:
        </h2>
        {/* This is super ugly */}
        <TaskListItem
          plannedList={groupedTasks?.byParent[parentTask.parentId?.toString() ?? '']?.children?.filter(isPlanned) ?? []}
          task={parentTask}
          selected={true}
        />
      </>}
      <h2>
        My plan:
      </h2>
      {planned ? <TaskList
        tasks={planned}
        selectedTask={selectedTask}
        onSelectedChange={setTaskIsSelected}
      /> : <p>Loading...</p>}
      <h2>
        Scheduled tasks:
      </h2>
      {scheduled && planned ? <ul>
        {scheduled.map(t => (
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
      <h2>
        Unprioritized tasks:
      </h2>
      {unscheduled && planned ? <ul>
        {unscheduled.map(t => (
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
