import Head from 'next/head';
import { useState } from 'react';
import { useMutation, useQuery } from '../convex/_generated/react';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [newTaskText, setNewTaskText] = useState('New task');

  const tasks = useQuery('listTasks');

  const addTask = useMutation('addTask');

  return (
    <div className={styles.container}>
      <Head>
        <title>Convex starter</title>
        <meta name="description" content="Convex starter site" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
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
        <button onClick={() => addTask(newTaskText)}>Add &quot;{newTaskText}&quot;</button>
      </div>
    </div>
  )
}
