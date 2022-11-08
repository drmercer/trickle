import { Task } from "../types/task";
import { useTaskUpdateFor, useTaskUpdates } from "../db/react/hooks";
import { moveTaskToIdx } from "../utils/list";

export interface TaskListItemProps {
  task: Task
  list: Task[]
}

export function TaskListItem({ task, list }: TaskListItemProps) {
  const updateTasks = useTaskUpdates();
  const updateTask = useTaskUpdateFor(task);

  const index = list.indexOf(task);
  async function updateTaskIndex(newIndex: number) {
    console.log('update task index to ' + newIndex)
    await updateTasks(moveTaskToIdx(list, index, newIndex));
  }

  return <div>
    {index === 0 && <strong>Current:&nbsp;</strong>}
    {index === 1 && <strong>Up next:&nbsp;</strong>}
    {!task.displayOrder && <strong>Unprioritized:&nbsp;</strong>}
    <span style={{ textDecoration: task.complete ? 'line-through' : '' }}>
      {`${task.text}`}
    </span>
    &nbsp;
    <button onClick={() => updateTask({ complete: !task.complete })}>Complete</button>
    {index === 0 && <button onClick={() => updateTaskIndex(1)}>Postpone</button>}
    {index > 1 && <button onClick={() => updateTaskIndex(1)}>Do next</button>}
  </div>
}
