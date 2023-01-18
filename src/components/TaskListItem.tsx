import { useDebug } from "../hooks/debug";
import { sid, Task } from "../types/task";
import { TaskQuickActionsBar } from "./TaskQuickActionsBar";
import { TaskText } from "./TaskText";
import s from './TaskListItem.module.css';
import { isUrgentNow } from "../fn/task/view";
import { useNow } from "../hooks/datetime";
import { taskLink } from "../fn/task/link";
import { Link } from "./ui/Link";
import { useTasksByParent } from "../db/hooks/taskstore";
import { UnstyledButton } from "./ui/UnstyledButton";
import { Card } from "./ui/Card";
import { ReactNode } from "react";

export interface TaskListItemProps {
  task: Task
  selected?: boolean
  onSelectedChange?: (t: Task, newSelected: boolean) => void
  dragHandle?: ReactNode
}

export function TaskListItem({ task, selected, onSelectedChange, dragHandle }: TaskListItemProps) {
  const children = useTasksByParent(sid(task));
  const childrenCount = children.length || undefined;

  const isDebug = useDebug();
  const currentTime = useNow();
  const urgentNow = isUrgentNow(currentTime)(task)
  const urgentTimeStr = new Date(task?.urgentAt || 0).toLocaleTimeString();
  const [text, link] = taskLink(task.text);
  return <Card data-task={JSON.stringify(task)}>
    <div className={s.taskHeader}>
      {dragHandle}
      <UnstyledButton className={s.title} onClick={onSelectedChange && (() => onSelectedChange(task, !selected))}>
        <TaskText
          style={{ textDecoration: task.complete ? 'line-through' : '' }}
        >
          {isDebug && `(${task.displayOrder}) `}
          {text || '"" (nameless task)'}
        </TaskText>
        {urgentNow && <span className={s.urgent}>
          {` (Urgent! as of ${urgentTimeStr})`}
        </span>}
        {!urgentNow && task.urgentAt && <span className={s.urgentSoon}>
          {` (Urgent at ${urgentTimeStr})`}
        </span>}
      </UnstyledButton>
      {childrenCount && <span>
        {` (${childrenCount} children)`}
      </span>}
      {link && <a href={link} target='_blank' rel='noreferrer'>
        🔗
      </a>}
    </div>
    {selected && <div>
      {task.urgentAt && `Urgent at ${urgentTimeStr}`}
      <TaskQuickActionsBar t={task} />
      {childrenCount && <div><Link href={`/app/plan/` + sid(task)}>View children</Link></div>}
    </div>}
  </Card>
}
