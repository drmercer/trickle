import { Link } from '../ui/Link';
import { useState } from 'react';
import { AddTaskView } from '../AddTaskView';
import { TaskList } from '../TaskList';
import { TaskListItem } from '../TaskListItem';
import { isPlanned, isUnplanned, isUrgent, sid, Task, UrgentTask } from '../../types/task';
import { DebugLinks } from '../DebugLinks';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { useAuthedUser } from '../../hooks/auth';
import { useTaskById, useTasksByParent } from '../../db/hooks/taskstore';
import { TaskText } from '../TaskText';
import { StandardLayout } from '../layouts/StandardLayout';
import s from './PlanPage.module.css';

export interface PlanPageProps {
  parentId?: string | null
}

export default function PlanPage({ parentId = null }: PlanPageProps) {
  const { user } = useAuthedUser();

  useBumpUrgentTasksWithSoundAndNotification();

  const tasks: Task[] = useTasksByParent(parentId);
  const parentTask: Task | undefined = useTaskById(parentId);
  const planned = tasks.filter(isPlanned);
  const scheduledUnplanned: UrgentTask[] = tasks.filter<Task>(isUnplanned).filter(isUrgent);
  const unscheduledUnplanned = tasks.filter(isUnplanned).filter(t => !isUrgent(t));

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
    <StandardLayout>
      <p>
        You are logged in as <strong>{user?.email ?? 'unknown'}</strong>
      </p>
      <h1>
        My tasks list
      </h1>
      <Link href='/focus'>
        Enter focus mode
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
        <TaskText>{parentTask.text}</TaskText>
      </>}
      <h2>
        My plan:
      </h2>
      <TaskList
        tasks={planned}
        selectedTask={selectedTask}
        onSelectedChange={setTaskIsSelected}
      />
      {!!scheduledUnplanned.length && <>
        <h2>
          Scheduled tasks:
        </h2>
        <ul className={s.unsortedTasks}>
          {scheduledUnplanned.sort((a, b) => a.urgentAt - b.urgentAt).map(t => (
            <li key={sid(t)}>
              <TaskListItem
                task={t}
                selected={t === selectedTask}
                onSelectedChange={setTaskIsSelected}
              />
            </li>
          ))}
        </ul>
      </>}
      <h2>
        Unprioritized tasks:
      </h2>
      <ul className={s.unsortedTasks}>
        {unscheduledUnplanned.map(t => (
          <li key={sid(t)}>
            <TaskListItem
              task={t}
              selected={t === selectedTask}
              onSelectedChange={setTaskIsSelected}
            />
          </li>
        ))}
      </ul>
      <AddTaskView defaultParent={parentTask?._id} />
    </StandardLayout>
  )
}
