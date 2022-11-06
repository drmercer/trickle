import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useTaskList, useTaskUpdates } from '../../../src/db/react/hooks';
import styles from '../../../styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const projectId = String(router.query.pid);
  const projectUrl = `/project/${projectId}`;

  const tasks = useTaskList(projectId);

  const headTask = tasks?.filter(t => !t.complete)?.[0];

  useEffect(() => {
    if (tasks && !headTask) {
      router.push(projectUrl);
    }
  }, [tasks, headTask, projectUrl, router])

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
    <div className={styles.container}>
      <h1>Focus mode</h1>
      <Link href={projectUrl}>
        Exit focus mode
      </Link>
      <section style={{ display: 'flex', justifyContent: 'center', fontSize: '3em' }}>
        <div>
          <div>{headTask?.text}</div>
          <button onClick={completeTask}>
            Complete
          </button>
        </div>
      </section>
    </div>
  )
}
