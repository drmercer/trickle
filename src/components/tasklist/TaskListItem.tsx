import { useDebug } from '../../hooks/debug';
import { isPlanned, type Task } from '../../types/task';
import { TaskText } from '../TaskText';
import { isUrgentNow } from '../../fn/task/urgent';
import { useNow } from '../../hooks/datetime';
import { taskLink } from '../../fn/task/link';
import { Card } from '../ui/Card';
import { useId, type ReactNode } from 'react';
import { ProjectLink } from '../ProjectLink';
import { stringifyUserDateTime } from '../../utils/userdate';
import { useCompleteTask } from '../../hooks/quickactions';

export interface TaskListItemProps {
  task: Task;
  dragHandle?: ReactNode;
  togglePrioritized: () => void;
}

export function TaskListItem({
  task,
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

  const completeTask = useCompleteTask(task);

  const menuId = `task-item-menu-${useId()}`;

  return (
    <Card data-task={JSON.stringify(task)}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
        }}
      >
        {!isPlanned(task) && (
          <button aria-label="Add to plan" onClick={togglePrioritized}>
            ➕
          </button>
        )}

        <div style={{ flex: 1 }}>
          <TaskText>
            {isDebug && !!task.displayOrder && `(${task.displayOrder}) `}
            {text || '"" (nameless task)'}
          </TaskText>
          {urgentNow && <span>{` (Urgent! as of ${urgentTimeStr})`}</span>}
          {!urgentNow && task.urgent?.at && (
            <span>{` (Urgent at ${urgentTimeStr})`}</span>
          )}
          {notDoableUntil && <span>{` (Doable at ${notDoableUntil})`}</span>}
        </div>

        {link && (
          <a href={link} target="_blank" rel="noreferrer">
            🔗
          </a>
        )}

        {!!task.instanceOfProject && (
          <ProjectLink projectId={task.instanceOfProject}>
            Edit plan
          </ProjectLink>
        )}

        <button popoverTarget={menuId} aria-label="Task actions">
          ☰
        </button>

        {dragHandle}
      </div>
      <menu popover id={menuId}>
        {completeTask && (
          <li>
            <button onClick={completeTask}>
              {task.instanceOfProject ? 'Done for now' : 'Done'}
            </button>
          </li>
        )}
        {isPlanned(task) && (
          <button onClick={togglePrioritized}>Remove from plan</button>
        )}
      </menu>
    </Card>
  );
}
