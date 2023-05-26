import { useDebug } from "../../hooks/debug";
import { isPlanned, Task } from "../../types/task";
import { TaskQuickActionsBar } from "../TaskQuickActionsBar";
import { TaskText } from "../TaskText";
import s from './TaskListItem.module.css';
import { isUrgentNow } from "../../fn/task/urgent";
import { useNow } from "../../hooks/datetime";
import { taskLink } from "../../fn/task/link";
import { useTasksByProject } from "../../db/hooks/taskstore";
import { UnstyledButton } from "../ui/UnstyledButton";
import { Card } from "../ui/Card";
import { ReactNode } from "react";
import { useAvailableQuickActions } from "../../hooks/quickactions";
import { Button } from "../ui/Button";
import { ProjectLink } from "../ProjectLink";

export interface TaskListItemProps {
  task: Task
  selected?: boolean
  onSelectedChange?: (t: Task, newSelected: boolean) => void
  dragHandle?: ReactNode
}

export function TaskListItem({ task, selected, onSelectedChange, dragHandle }: TaskListItemProps) {
  const children = useTasksByProject(task.instanceOfProject, false);
  const childrenCount = children.length;

  const isDebug = useDebug();
  const currentTime = useNow();
  const urgentNow = isUrgentNow(currentTime)(task)
  const urgentTimeStr = new Date(task?.urgentAt || 0).toLocaleTimeString();
  const [text, link] = taskLink(task.text);

  const siblings = useTasksByProject(task.projectId).filter(isPlanned);
  const { doLater, doNext, doNow, prioritizeLater: removeFromPlan } = useAvailableQuickActions(task, siblings);
  // TODO implement "add at cursor" feature
  const addToPlan = doLater || doNext || doNow;

  return <Card data-task={JSON.stringify(task)}>
    <div className={s.taskHeader}>
      {/* TODO make these buttons accessible and more explanatory */}
      {!isPlanned(task) && <Button compact className={s.addOrRemove} onClick={addToPlan}>+</Button>}
      {isPlanned(task) && <Button compact className={s.addOrRemove} onClick={removeFromPlan}>-</Button>}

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

      {link && <a href={link} target='_blank' rel='noreferrer'>
        🔗
      </a>}

      {!!task.instanceOfProject && <ProjectLink projectId={task.instanceOfProject}>
        {`(${childrenCount})`}
      </ProjectLink>}

      {dragHandle}
    </div>
    {selected && <div>
      {task.urgentAt && `Urgent at ${urgentTimeStr}`}
      <TaskQuickActionsBar t={task} allowReconsider={false} />
    </div>}
  </Card>
}
