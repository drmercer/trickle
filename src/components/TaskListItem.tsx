import { useDebug } from "../hooks/debug";
import { PlannedTask, Task } from "../types/task";
import { TaskQuickActionsBar } from "./TaskQuickActionsBar";

export interface TaskListItemProps {
  task: Task
  plannedList: PlannedTask[]
  selected?: boolean
  onSelectedChange?: (t: Task, newSelected: boolean) => void
}

export function TaskListItem({ task, plannedList, selected, onSelectedChange }: TaskListItemProps) {
  const isDebug = useDebug();
  return <div data-task={JSON.stringify(task)}>
    <div>
      <span
        style={{ textDecoration: task.complete ? 'line-through' : '' }}
        onClick={onSelectedChange && (() => onSelectedChange(task, !selected))}
      >
        {`${isDebug ? `(${task.displayOrder}) ` : ''}${task.text || '"" (nameless task)'}`}
      </span>
    </div>
    {!task.complete && selected && <TaskQuickActionsBar t={task} plan={plannedList} />}
  </div>
}
