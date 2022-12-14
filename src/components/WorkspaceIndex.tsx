import { Link } from './pres/Link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AddTaskView } from './AddTaskView';
import { TaskList } from './TaskList';
import { TaskListItem } from './TaskListItem';
import { useOpenTasks, usePlannedTasks } from '../db/hooks/task';
import { isUnplanned, sid, Task } from '../types/task';
import { rememberWorkspace } from '../utils/rememberworkspace';
import { DebugLinks } from './DebugLinks';
import { useBumpUrgentTasks } from '../hooks/urgent';
import { useAuthedUser } from '../hooks/auth';

export default function WorkspaceIndex() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);
  const { user } = useAuthedUser();

  useEffect(() => {
    rememberWorkspace(workspaceId);
  }, [workspaceId])

  useBumpUrgentTasks(workspaceId);

  const planned = usePlannedTasks(workspaceId);
  const unplanned = useOpenTasks(workspaceId)?.filter(isUnplanned);

  const cannotFocusYet = !!planned && !planned.length;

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
    <div>
      <h1>
        Workspaces are retiring
      </h1>
      <p>
        You are logged in as this user:
      </p>
      <pre>
        {JSON.stringify(user, null, 2)}
      </pre>
      <h1>
        Workspace tasks list
      </h1>
      <Link href={`/workspace/${workspaceId}/focus`} disabled={cannotFocusYet}>
        Enter focus mode{cannotFocusYet && ' (add a task to your plan first)'}
      </Link>
      {' | '}
      <Link href={`/workspace/${workspaceId}/grants`}>
        Manage access grants
      </Link>
      {' | '}
      <DebugLinks />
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
          <li key={sid(t)}>
            <TaskListItem
              task={t}
              plannedList={planned}
              selected={t === selectedTask}
              onSelectedChange={setTaskIsSelected}
            />
          </li>
        ))}
      </ul> : <p>Loading...</p>}
      {planned && <AddTaskView workspaceId={workspaceId} currentPlan={planned} />}
    </div>
  )
}
