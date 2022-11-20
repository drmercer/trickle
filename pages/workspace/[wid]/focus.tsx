import { Link } from '../../../src/components/pres/Link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskQuickActionsBar } from '../../../src/components/TaskQuickActionsBar';
import { useTaskList } from '../../../src/db/react/hooks';
import s from './focus.module.css';
import { DebugLinks } from '../../../src/components/DebugLinks';
import { isPlanned } from '../../../src/types/task';

export default function Focus() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);
  const workspaceUrl = `/workspace/${workspaceId}`;

  const tasks = useTaskList(workspaceId);

  const plan = tasks?.filter(isPlanned).filter(t => !t.complete);
  const headTask = plan?.[0];

  useEffect(() => {
    if (plan?.length === 0) {
      router.push(workspaceUrl);
    }
  }, [workspaceUrl, router, plan?.length])

  return (
    <section className={s.page}>
      <header>
        {'You\'re in focus mode'} |&nbsp;
        <Link href={workspaceUrl}>
          Exit focus mode
        </Link>
        &nbsp;|&nbsp;
        <DebugLinks />
      </header>
      <main className={s.main}>
        {headTask ? <div className={s.focusTask}>
          <div className={s.focusTaskTitle}>{headTask?.text}</div>
          <TaskQuickActionsBar t={headTask} plan={plan} />
        </div> : <div>
          Loading...
        </div>}
      </main>
      <nav className={s.footer}>
        <AddTaskView workspaceId={workspaceId} currentPlan={plan ?? []} />
      </nav>
    </section>
  )
}
