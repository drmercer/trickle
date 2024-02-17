import { useDebug } from '../../hooks/debug';
import { isPlanned, Task } from '../../types/task';
import { TaskQuickActionsBar } from '../TaskQuickActionsBar';
import { TaskText } from '../TaskText';
import s from './TaskListItem.module.css';
import { isUrgentNow } from '../../fn/task/urgent';
import { useNow } from '../../hooks/datetime';
import { taskLink } from '../../fn/task/link';
import { UnstyledButton } from '../ui/UnstyledButton';
import { Card } from '../ui/Card';
import { ReactNode } from 'react';
import { Button } from '../ui/Button';
import { ProjectLink } from '../ProjectLink';
import { stringifyUserDateTime } from '../../utils/userdate';
import SlIconButton from '@shoelace-style/shoelace/dist/react/icon-button/index';

export interface TaskListItemProps {
  task: Task;
  selected?: boolean;
  onSelectedChange?: (t: Task, newSelected: boolean) => void;
  dragHandle?: ReactNode;
  togglePrioritized: () => void;
}

export function TaskListItem({
  task,
  selected,
  onSelectedChange,
  dragHandle,
  togglePrioritized,
}: TaskListItemProps) {
  const isDebug = useDebug();
  const currentTime = useNow();
  const urgentNow = isUrgentNow(currentTime)(task);
  const urgentTimeStr = stringifyUserDateTime(task?.urgent?.at ?? new Date());
  const notDoableUntil =
    task.doable && task.doable.at > currentTime
      ? stringifyUserDateTime(task.doable.at)
      : '';
  const [text, link] = taskLink(task.text);

  return (
    <Card data-task={JSON.stringify(task)}>
      <div className={s.taskHeader}>
        {!isPlanned(task) && (
          <SlIconButton
            className={s.addOrRemove}
            name="plus-circle-dotted"
            label="Add to plan"
            onClick={togglePrioritized}
          />
        )}
        {isPlanned(task) && (
          <SlIconButton
            className={s.addOrRemove}
            name="dash-circle-dotted"
            label="Remove from plan"
            onClick={togglePrioritized}
          />
        )}

        <UnstyledButton
          className={s.title}
          onClick={
            onSelectedChange && (() => onSelectedChange(task, !selected))
          }
        >
          <TaskText
            style={{ textDecoration: task.complete ? 'line-through' : '' }}
          >
            {isDebug && !!task.displayOrder && `(${task.displayOrder}) `}
            {text || '"" (nameless task)'}
          </TaskText>
          {urgentNow && (
            <span className={s.urgent}>
              {` (Urgent! as of ${urgentTimeStr})`}
            </span>
          )}
          {!urgentNow && task.urgent?.at && (
            <span className={s.urgentSoon}>
              {` (Urgent at ${urgentTimeStr})`}
            </span>
          )}
          {notDoableUntil && (
            <span className={s.urgentSoon}>
              {` (Doable at ${notDoableUntil})`}
            </span>
          )}
        </UnstyledButton>

        {link && (
          <a href={link} target="_blank" rel="noreferrer">
            🔗
          </a>
        )}

        {!!task.instanceOfProject && (
          <ProjectLink compact projectId={task.instanceOfProject}>
            Edit plan
          </ProjectLink>
        )}

        {dragHandle}
      </div>
      {selected && (
        <div>
          {task.urgent?.at && `Urgent at ${urgentTimeStr}`}
          <TaskQuickActionsBar t={task} allowReconsider={false} />
        </div>
      )}
    </Card>
  );
}
