import Head from 'next/head';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useTaskAdd, useTaskList } from '../../../src/db/react/hooks';
import styles from '../../../styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const projectId = String(router.query.pid);

  const [newTaskText, setNewTaskText] = useState('New task');

  const tasks = useTaskList(projectId);

  const addTask = useTaskAdd();

  return (
    <div className={styles.container}>
      <Head>
        <title>Convex starter</title>
        <meta name="description" content="Convex starter site" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <h1>Project tasks list</h1>
      <p>Project ID: <code>{projectId}</code></p>
      <ul>
        {tasks?.map((t, i) =>
          <li key={i}>
            {t.text}
          </li>
        )}
      </ul>
      <div>
        Add a task:
        <input type="text" value={newTaskText} onInput={e => setNewTaskText(e.currentTarget.value)} />
        <button onClick={() => addTask(projectId, newTaskText)}>Add &quot;{newTaskText}&quot;</button>
      </div>
    </div>
  )
}
