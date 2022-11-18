import { Link } from '../../../src/components/pres/Link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskList } from '../../../src/components/TaskList';
import { TaskListItem } from '../../../src/components/TaskListItem';
import { useTaskList } from '../../../src/db/react/hooks';
import { sid, Task } from '../../../src/types/task';
import { rememberWorkspace } from '../../../src/utils/rememberworkspace';
import styles from '../../../styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);

  useEffect(() => {
    rememberWorkspace(workspaceId);
  }, [workspaceId])

  const tasks = useTaskList(workspaceId);

  const planned = tasks?.filter(t => !t.complete && t.displayOrder);
  const unplanned = tasks?.filter(t => !t.complete && !t.displayOrder);
  const completed = tasks?.filter(t => t.complete);

  const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);

  function setTaskIsSelected(t: Task, isSelected: boolean) {
    console.log({ t, isSelected });
    if (isSelected) {
      setSelectedTask(t);
    } else if (selectedTask === t) {
      setSelectedTask(undefined);
    }
  }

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
      &nbsp;|&nbsp;
      <Link href='https://todoist.com/add?project_id=2301528574' target='_blank'>Feedback</Link>
      <h2>
        My plan:
      </h2>
      {planned ? <TaskList
        tasks={planned}
        selectedTask={selectedTask}
        onSelectedChange={setTaskIsSelected}
      /> : <p>Loading...</p>}
      <h2>
        Unprioritized tasks:
      </h2>
      {unplanned && planned ? <ul>
        {unplanned.map(t => (
          <TaskListItem
            key={sid(t)}
            task={t}
            plannedList={planned}
            selected={t === selectedTask}
            onSelectedChange={setTaskIsSelected}
          />
        ))}
      </ul> : <p>Loading...</p>}
      {planned && <AddTaskView workspaceId={workspaceId} currentPlan={planned} />}
      <h2>
        Completed tasks:
      </h2>
      {/* TODO use a different kind of list for completed tasks */}
      {completed ? <TaskList tasks={completed} /> : <p>Loading...</p>}
    </div>
  )
}
