import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { useTaskList, useTaskUpdates } from '../../../src/db/react/hooks';
import styles from '../../../styles/Home.module.css';
import s from './focus.module.css';

export default function Home() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);
  const workspaceUrl = `/workspace/${workspaceId}`;

  const tasks = useTaskList(workspaceId);

  const headTask = tasks?.filter(t => !t.complete)?.[0];

  useEffect(() => {
    if (tasks && !headTask) {
      router.push(workspaceUrl);
    }
  }, [tasks, headTask, workspaceUrl, router])

  const updateTasks = useTaskUpdates();

  function completeTask() {
    if (headTask) {
      updateTasks([
        {
          ...headTask,
          complete: true,
        },
      ])
    }
  }

  return (
    <section className={styles.container + ' ' + s.page}>
      <header>
        Focus mode -
        <Link href={workspaceUrl}>
          Exit focus mode
        </Link>
      </header>
      <main className={s.main}>
        <div>
          <div style={{ fontSize: '3em' }}>{headTask?.text}</div>
          <button onClick={completeTask}>
            Complete
          </button>
        </div>
      </main>
      <nav className={s.footer}>
        TODO footer
        <AddTaskView workspaceId={workspaceId} />
      </nav>
    </section>
  )
}
