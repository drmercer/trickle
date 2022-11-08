import { Task } from "../types/task";
import { useTaskUpdateFor, useTaskUpdates } from "../db/react/hooks";
import { moveTaskToIdx } from "../utils/list";

export interface TaskListItemProps {
  task: Task
  plannedList: Task[]
}

export function TaskListItem({ task, plannedList }: TaskListItemProps) {
  const updateTasks = useTaskUpdates();
  const updateTask = useTaskUpdateFor(task);

  async function updateTaskIndex(newIndex: number) {
    console.log('update task index to ' + newIndex)
    await updateTasks(moveTaskToIdx(plannedList, task, newIndex));
  }

  const isCurrent = plannedList[0] === task;
  const isNext = plannedList[1] === task;
  return <div>
    <div>
      {!task.displayOrder && <strong>Unprioritized:&nbsp;</strong>}
      <span style={{ textDecoration: task.complete ? 'line-through' : '' }}>
        {`${task.text}`}
      </span>
      {isCurrent && <strong style={{ marginInline: 5 }}>(Current!)</strong>}
      {isNext && <strong style={{ marginInline: 5 }}>(Up next!)</strong>}
    </div>
    {!task.complete && <div>
      <button onClick={() => updateTask({ complete: !task.complete })}>Complete</button>
      {isCurrent && <button onClick={() => updateTaskIndex(1)}>Postpone</button>}
      {!isCurrent && <button onClick={() => updateTaskIndex(0)}>Do now</button>}
      {!isCurrent && !isNext && <button onClick={() => updateTaskIndex(1)}>Do next</button>}
      <button onClick={() => updateTaskIndex(plannedList.length)}>Do later</button>
    </div>}
  </div>
}
