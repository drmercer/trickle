import { useDebug } from "../hooks/debug";
import { PlannedTask, sid, Task } from "../types/task";
import { TaskQuickActionsBar } from "./TaskQuickActionsBar";
import { TaskText } from "./TaskText";
import s from './TaskListItem.module.css';
import { isUrgentNow } from "../fn/task/view";
import { useNow } from "../hooks/datetime";
import { taskLink } from "../fn/task/link";
import { useGroupedOpenTasks } from "../db/hooks/task";
import { Link } from "./pres/Link";

export interface TaskListItemProps {
  task: Task
  plannedList: PlannedTask[]
  selected?: boolean
  onSelectedChange?: (t: Task, newSelected: boolean) => void
}

export function TaskListItem({ task, plannedList, selected, onSelectedChange }: TaskListItemProps) {
  const groupedTasks = useGroupedOpenTasks();
  const childrenCount = groupedTasks?.byParent[sid(task)]?.children?.length;

  const isDebug = useDebug();
  const currentTime = useNow();
  const urgentNow = isUrgentNow(currentTime)(task)
  const urgentTimeStr = new Date(task?.urgentAt || 0).toLocaleTimeString();
  const [text, link] = taskLink(task.text);
  return <div data-task={JSON.stringify(task)} className={s.taskListItem}>
    <div>
      <TaskText
        lines={1}
        style={{ textDecoration: task.complete ? 'line-through' : '' }}
        onClick={onSelectedChange && (() => onSelectedChange(task, !selected))}
      >
        {isDebug && `(${task.displayOrder}) `}
        {text || '"" (nameless task)'}
        {childrenCount && <span>
          {` (${childrenCount} children)`}
        </span>}
        {urgentNow && <span className={s.urgent}>
          {` (Urgent! as of ${urgentTimeStr})`}
        </span>}
        {!urgentNow && task.urgentAt && <span className={s.urgentSoon}>
          {` (Urgent at ${urgentTimeStr})`}
        </span>}
      </TaskText>
      {link && <a href={link} target='_blank' rel='noreferrer'>
        🔗
      </a>}
    </div>
    {selected && <div>
      {task.urgentAt && `Urgent at ${urgentTimeStr}`}
      <TaskQuickActionsBar t={task} plan={plannedList} />
      {childrenCount && <div><Link href={`/plan/` + sid(task)}>View children</Link></div>}
    </div>}
  </div>
}
