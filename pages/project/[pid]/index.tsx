import Link from 'next/link';
import { useRouter } from 'next/router';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskList } from '../../../src/components/TaskList';
import { useTaskList } from '../../../src/db/react/hooks';
import styles from '../../../styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const projectId = String(router.query.pid);

  const tasks = useTaskList(projectId);

  return (
    <div className={styles.container}>
      <h1>
        Project tasks list
      </h1>
      <p>
        Project ID: <code>{projectId}</code>
      </p>
      <Link href={`/project/${projectId}/focus`}>
        Enter focus mode
      </Link>
      <h2>
        Tasks:
      </h2>
      {tasks ? <TaskList tasks={tasks.filter(t => !t.complete)} /> : <p>Loading...</p>}
      <AddTaskView projectId={projectId} />
      <h2>
        Completed tasks:
      </h2>
      {tasks ? <TaskList tasks={tasks.filter(t => t.complete)} /> : <p>Loading...</p>}
    </div>
  )
}
