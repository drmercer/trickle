import { useDebug } from "../hooks/debug";
import { PlannedTask, Task } from "../types/task";
import { TaskQuickActionsBar } from "./TaskQuickActionsBar";
import { TaskText } from "./TaskText";
import s from './TaskListItem.module.css';
import { isUrgentNow, isUrgentSoon } from "../fn/task/view";
import { useNow } from "../hooks/datetime";

export interface TaskListItemProps {
  task: Task
  plannedList: PlannedTask[]
  selected?: boolean
  onSelectedChange?: (t: Task, newSelected: boolean) => void
}

export function TaskListItem({ task, plannedList, selected, onSelectedChange }: TaskListItemProps) {
  const isDebug = useDebug();
  const currentTime = useNow();
  const urgentNow = isUrgentNow(currentTime)(task)
  const urgentSoon = isUrgentSoon(currentTime)(task)
  const urgentTimeStr = new Date(task?.urgentAt || 0).toLocaleTimeString();
  return <div data-task={JSON.stringify(task)} className={s.taskListItem}>
    <div>
      <TaskText
        lines={1}
        style={{ textDecoration: task.complete ? 'line-through' : '' }}
        onClick={onSelectedChange && (() => onSelectedChange(task, !selected))}
      >
        {urgentNow && <span className={s.urgent}>
          {`(Urgent! as of ${urgentTimeStr}) `}
        </span>}
        {urgentSoon && <span className={s.urgentSoon}>
          {`(Urgent at ${urgentTimeStr}) `}
        </span>}
        {`${isDebug ? `(${task.displayOrder}) ` : ''}${task.text || '"" (nameless task)'}`}
      </TaskText>
    </div>
    {selected && <div>
      {task.urgentAt && `Urgent at ${new Date(task.urgentAt).toLocaleTimeString()}`}
      <TaskQuickActionsBar t={task} plan={plannedList} />
    </div>}
  </div>
}
