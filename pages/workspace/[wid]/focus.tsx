import { Link } from '../../../src/components/pres/Link';
import { useRouter } from 'next/router';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskQuickActionsBar } from '../../../src/components/TaskQuickActionsBar';
import { useOpenTasks, usePlannedTasks } from '../../../src/db/hooks/task';
import s from './focus.module.css';
import { DebugLinks } from '../../../src/components/DebugLinks';
import { isUnplanned } from '../../../src/types/task';
import { TaskText } from '../../../src/components/TaskText';
import { useBumpUrgentTasks } from '../../../src/hooks/urgent';
import { useNow } from '../../../src/hooks/datetime';
import { isUrgentNow } from '../../../src/fn/task/view';

export default function Focus() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);
  const workspaceUrl = `/workspace/${workspaceId}`;

  useBumpUrgentTasks(workspaceId);

  const tasks = useOpenTasks(workspaceId);
  const plan = usePlannedTasks(workspaceId);

  const now = useNow();

  const unplannedCount = tasks?.filter(isUnplanned).length;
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
          <TaskText className={s.focusTaskTitle}>{headTask.text ?? 'Loading...'}</TaskText>
          {isUrgentNow(now)(headTask) && <p className={s.urgent}>
            Urgent as of {new Date(headTask.urgentAt || 0).toLocaleTimeString()}
          </p>}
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
