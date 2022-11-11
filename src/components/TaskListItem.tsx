import { Task } from "../types/task";
import { useAvailableQuickActions, useCompleteTask } from "../hooks/quickactions";

export interface TaskListItemProps {
  task: Task
  plannedList: Task[]
  selected?: boolean
  onSelectedChange?: (t: Task, newSelected: boolean) => void
}

export function TaskListItem({ task, plannedList, selected, onSelectedChange }: TaskListItemProps) {
  const completeTask = useCompleteTask(task);
  const { doNow, doNext, postpone, doLater } = useAvailableQuickActions(task, plannedList);

  return <div>
    <div>
      {!task.displayOrder && <strong>Unprioritized:&nbsp;</strong>}
      <span
        style={{ textDecoration: task.complete ? 'line-through' : '' }}
        onClick={onSelectedChange && (() => onSelectedChange(task, !selected))}
      >
        {`${task.text}`}
      </span>
    </div>
    {!task.complete && selected && <div>
      <button onClick={completeTask}> Complete</button>
      {postpone && <button onClick={postpone}>Postpone</button>}
      {doNow && <button onClick={doNow}>Do now</button>}
      {doNext && <button onClick={doNext}>Do next</button>}
      <button onClick={doLater}>Do later</button>
    </div>}
  </div>
}
