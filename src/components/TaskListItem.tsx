import { Task } from "../types/task";
import { TaskQuickActionsBar } from "./TaskQuickActionsBar";

export interface TaskListItemProps {
  task: Task
  plannedList: Task[]
  selected?: boolean
  onSelectedChange?: (t: Task, newSelected: boolean) => void
}

export function TaskListItem({ task, plannedList, selected, onSelectedChange }: TaskListItemProps) {

  return <div data-task={JSON.stringify(task)}>
    <div>
      {task.displayOrder === null && <strong>Unprioritized:&nbsp;</strong>}
      <span
        style={{ textDecoration: task.complete ? 'line-through' : '' }}
        onClick={onSelectedChange && (() => onSelectedChange(task, !selected))}
      >
        {`${task.text}`}
      </span>
    </div>
    {!task.complete && selected && <TaskQuickActionsBar t={task} plan={plannedList} />}
  </div>
}
