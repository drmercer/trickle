import { Link } from '../../../src/components/pres/Link';
import { useRouter } from 'next/router';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskQuickActionsBar } from '../../../src/components/TaskQuickActionsBar';
import { useTaskList } from '../../../src/db/hooks/task';
import s from './focus.module.css';
import { DebugLinks } from '../../../src/components/DebugLinks';
import { isPlanned, isUnplanned } from '../../../src/types/task';
import { TaskText } from '../../../src/components/TaskText';
import { useBumpUrgentTasks } from '../../../src/hooks/urgent';

export default function Focus() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);
  const workspaceUrl = `/workspace/${workspaceId}`;

  useBumpUrgentTasks(workspaceId);

  const tasks = useTaskList(workspaceId)?.filter(t => !t.complete);

  const unplannedCount = tasks?.filter(isUnplanned).length;
  const plan = tasks?.filter(isPlanned);
  const headTask = plan?.[0];

  return (
    <section className={s.page}>
      <header>
        {'You\'re in focus mode | '}
        <Link href={workspaceUrl}>
          Exit focus mode
        </Link>
        {' | '}
        <DebugLinks />
      </header>
      <main className={s.main}>
        {!tasks && <div>
          Loading...
        </div>}
        {plan?.length === 0 && <div>
          No more planned tasks! Exit focus mode to continue.
        </div>}
        {headTask && <div className={s.focusTask}>
          <TaskText className={s.focusTaskTitle}>{headTask?.text ?? 'Loading...'}</TaskText>
          <TaskQuickActionsBar t={headTask} plan={plan} />
        </div>}
      </main>
      <footer className={s.footer}>
        <div>
          {tasks && `${plan?.length} items in your plan, ${unplannedCount} to prioritize later`}
        </div>
        <AddTaskView workspaceId={workspaceId} currentPlan={plan ?? []} />
      </footer>
    </section>
  )
}
