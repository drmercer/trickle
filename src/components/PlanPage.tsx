import { Link } from './pres/Link';
import { useState } from 'react';
import { AddTaskView } from './AddTaskView';
import { TaskList } from './TaskList';
import { TaskListItem } from './TaskListItem';
import { isPlanned, sid, Task } from '../types/task';
import { DebugLinks } from './DebugLinks';
import { useBumpUrgentTasksWithSoundAndNotification } from '../hooks/urgent';
import { useAuthedUser } from '../hooks/auth';
import { useTaskById, useTasksByParent, useTaskStore } from '../db/hooks/taskstore';

export interface PlanPageProps {
  parentId?: string | null
}

export default function PlanPage({ parentId = null }: PlanPageProps) {
  const { user } = useAuthedUser();

  useBumpUrgentTasksWithSoundAndNotification();

  const tasks: Task[] = useTasksByParent(parentId);
  const parentTask: Task | undefined = useTaskById(parentId);
  const { planned, scheduledUnplanned, unscheduledUnplanned } = useTaskStore();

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
        {/* Move this into TaskListItem - use task store hook */}
        <TaskListItem
          plannedList={tasks.filter(isPlanned)}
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
      {scheduledUnplanned && planned ? <ul>
        {scheduledUnplanned.map(t => (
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
      {unscheduledUnplanned && planned ? <ul>
        {unscheduledUnplanned.map(t => (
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
