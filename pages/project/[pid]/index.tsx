import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useTaskAdd, useTaskList, useTaskUpdate } from '../../../src/db/react/hooks';
import styles from '../../../styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const projectId = String(router.query.pid);

  const [newTaskText, setNewTaskText] = useState('');

  const tasks = useTaskList(projectId);

  const addTask = useTaskAdd();
  async function addNewTask() {
    const text = newTaskText;
    try {
      setNewTaskText('');
      await addTask(projectId, text);
    } catch (e) {
      console.error(e);
      setNewTaskText(text);
    }
  }

  const updateTask = useTaskUpdate();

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
      <ul>
        {tasks?.filter(t => !t.complete).map((t, i) =>
          <li key={i}>
            <button onClick={() => updateTask({ ...t, complete: true })}>Complete</button>
            <span>
              {`${t.text} (${t._id})`}
            </span>
          </li>
        )}
      </ul>
      <div>
        Add a task:
        <input
          type="text"
          value={newTaskText}
          onInput={e => setNewTaskText(e.currentTarget.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addNewTask();
            }
          }}
        />
        <button onClick={addNewTask}>
          Add &quot;{newTaskText}&quot;
        </button>
      </div>
      <h2>
        Completed tasks:
      </h2>
      <ul>
        {tasks?.filter(t => t.complete).map((t, i) =>
          <li key={i}>
            <button onClick={() => updateTask({ ...t, complete: false })}>Uncomplete</button>
            <span>
              {`${t.text} (${t._id})`}
            </span>
          </li>
        )}
      </ul>
    </div>
  )
}
