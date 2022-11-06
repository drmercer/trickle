import Link from 'next/link';
import { useRouter } from 'next/router';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskList } from '../../../src/components/TaskList';
import { useTaskList } from '../../../src/db/react/hooks';
import styles from '../../../styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);

  const tasks = useTaskList(workspaceId);

  return (
    <div className={styles.container}>
      <h1>
        Workspace tasks list
      </h1>
      <p>
        Workspace ID: <code>{workspaceId}</code>
      </p>
      <Link href={`/workspace/${workspaceId}/focus`}>
        Enter focus mode
      </Link>
      <h2>
        Tasks:
      </h2>
      {tasks ? <TaskList tasks={tasks.filter(t => !t.complete)} /> : <p>Loading...</p>}
      <AddTaskView workspaceId={workspaceId} />
      <h2>
        Completed tasks:
      </h2>
      {/* TODO use a different kind of list for completed tasks */}
      {tasks ? <TaskList tasks={tasks.filter(t => t.complete)} /> : <p>Loading...</p>}
    </div>
  )
}
