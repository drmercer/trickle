import { Link } from '../../../src/components/pres/Link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AddTaskView } from '../../../src/components/AddTaskView';
import { TaskList } from '../../../src/components/TaskList';
import { TaskListItem } from '../../../src/components/TaskListItem';
import { useTaskList } from '../../../src/db/hooks/task';
import { isPlanned, isUnplanned, sid, Task } from '../../../src/types/task';
import { rememberWorkspace } from '../../../src/utils/rememberworkspace';
import { DebugLinks } from '../../../src/components/DebugLinks';
import { useBumpUrgentTasks } from '../../../src/hooks/urgent';

export default function WorkspaceIndex() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);

  useEffect(() => {
    rememberWorkspace(workspaceId);
  }, [workspaceId])

  useBumpUrgentTasks(workspaceId);

  const tasks = useTaskList(workspaceId);

  const planned = tasks?.filter(t => !t.complete).filter(isPlanned);
  const unplanned = tasks?.filter(t => !t.complete).filter(isUnplanned);
  const completed = tasks?.filter(t => t.complete);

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
      <h2>
        Completed tasks
      </h2>
      <details style={{ marginTop: 20 }}>
        <summary>Completed tasks:</summary>
        <ul>
          {completed?.map(t => <li key={sid(t)}>{t.text || '"" (nameless)'}</li>)}
        </ul>
      </details>
    </div>
  )
}
