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

  return <div>
    <div>
      {!task.displayOrder && <strong>Unprioritized:&nbsp;</strong>}
      <span style={{ textDecoration: task.complete ? 'line-through' : '' }}>
        {`${task.text}`}
      </span>
      {plannedList[0] === task && <strong style={{ marginInline: 5 }}>(Current!)</strong>}
      {plannedList[1] === task && <strong style={{ marginInline: 5 }}>(Up next!)</strong>}
    </div>
    <div>
      <button onClick={() => updateTask({ complete: !task.complete })}>Complete</button>
      {plannedList[0] === task && <button onClick={() => updateTaskIndex(1)}>Postpone</button>}
      {plannedList[0] !== task && <button onClick={() => updateTaskIndex(0)}>Do now</button>}
      {plannedList[0] !== task && plannedList[1] !== task && <button onClick={() => updateTaskIndex(1)}>Do next</button>}
      <button onClick={() => updateTaskIndex(plannedList.length)}>Do later</button>
    </div>
  </div>
}
