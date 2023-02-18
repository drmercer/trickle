import { Link } from '../ui/Link';
import { useState } from 'react';
import { AddTaskView } from '../AddTaskView';
import { TaskList } from '../TaskList';
import { TaskListItem } from '../TaskListItem';
import { isPlanned, isUnplanned, isUrgent, sid, Task, TaskId, UrgentTask } from '../../types/task';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { useTaskById, useTasksByParent } from '../../db/hooks/taskstore';
import { StandardLayout } from '../layouts/StandardLayout';
import s from './PlanPage.module.css';
import { AppBar } from '../AppBar';
import { TaskAncestryBreadcrumbs } from '../TaskAncestryBreadcrumbs';
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { useCombinedEnableFns, usePauseAnimationsWhenNewTasks } from '../../hooks/animate';
import { stripLink } from '../../fn/task/link';
import { sortByUrgentAt } from '../../fn/task/urgent';

export interface PlanPageProps {
  parentId?: TaskId | null
}

export default function PlanPage({ parentId = null }: PlanPageProps) {
  useBumpUrgentTasksWithSoundAndNotification();

  const tasks: Task[] = useTasksByParent(parentId);
  const parentTask: Task | undefined = useTaskById(parentId);
  const planned = tasks.filter(isPlanned);
  const scheduledUnplanned: UrgentTask[] = tasks.filter<Task>(isUnplanned).filter(isUrgent);
  const unscheduledUnplanned = tasks.filter(isUnplanned).filter(t => !isUrgent(t));

  const [scheduledUnplannedRef, enable1] = useAutoAnimate();
  const [unscheduledUnplannedRef, enable2] = useAutoAnimate();
  const enableAnimations = useCombinedEnableFns(enable1, enable2);
  usePauseAnimationsWhenNewTasks(tasks, enableAnimations);

  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(undefined);

  function setTaskIsSelected(t: Task, isSelected: boolean) {
    if (isSelected) {
      setSelectedTaskId(sid(t));
    } else if (selectedTaskId === sid(t)) {
      setSelectedTaskId(undefined);
    }
  }

  return (
    <StandardLayout header={<AppBar />} innerClassName={s.page}>
      <nav>
        <Link href='/app'>
          Back to focusing
        </Link>
        {' | '}
        <Link href='/app/grants'>
          Manage access grants
        </Link>
      </nav>
      <TaskAncestryBreadcrumbs className={s.breadcrumbs} task={parentTask?._id} />
      <h1>
        {parentTask?.text ? stripLink(parentTask.text) : 'My plan'}
      </h1>
      <h2>
        Planned activities:
      </h2>
      <TaskList
        tasks={planned}
        selectedTaskId={selectedTaskId}
        onSelectedChange={setTaskIsSelected}
      />
      {!!scheduledUnplanned.length && <>
        <h2>
          Scheduled activities:
        </h2>
        <ul ref={scheduledUnplannedRef as any} className={s.unsortedTasks}>
          {scheduledUnplanned.sort(sortByUrgentAt).map(t => (
            <li key={sid(t)}>
              <TaskListItem
                task={t}
                selected={sid(t) === selectedTaskId}
                onSelectedChange={setTaskIsSelected}
              />
            </li>
          ))}
        </ul>
      </>}
      <h2>
        Unprioritized activities:
      </h2>
      <ul ref={unscheduledUnplannedRef as any} className={s.unsortedTasks}>
        {unscheduledUnplanned.map(t => (
          <li key={sid(t)}>
            <TaskListItem
              task={t}
              selected={sid(t) === selectedTaskId}
              onSelectedChange={setTaskIsSelected}
            />
          </li>
        ))}
      </ul>
      <AddTaskView defaultParent={parentTask?._id} hideParent />
    </StandardLayout>
  )
}
