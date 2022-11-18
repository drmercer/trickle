import { Link } from '../../../src/components/pres/Link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskQuickActionsBar } from '../../../src/components/TaskQuickActionsBar';
import { useTaskList } from '../../../src/db/react/hooks';
import styles from '../../../styles/Home.module.css';
import s from './focus.module.css';

export default function Home() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);
  const workspaceUrl = `/workspace/${workspaceId}`;

  const tasks = useTaskList(workspaceId);

  const plan = tasks?.filter(t => !t.complete);
  const headTask = plan?.[0];

  useEffect(() => {
    if (plan?.length === 0) {
      router.push(workspaceUrl);
    }
  }, [workspaceUrl, router, plan?.length])

  return (
    <section className={styles.container + ' ' + s.page}>
      <header>
        Focus mode -
        <Link href={workspaceUrl}>
          Exit focus mode
        </Link>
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
