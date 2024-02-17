import { useCompleteTask } from '../hooks/quickactions';
import { Task } from '../types/task';
import { Button } from './ui/Button';
import s from './TaskQuickActionsBar.module.css';

export interface TaskQuickActionsBarProps {
  t: Task;
  allowReconsider?: boolean;
}

/**
 * @deprecated Ideally, replace these actions with more intuitive UI
 *
 * Notes:
 * - postpone and do later are not very useful in practice, so I've removed them for now
 * - "done for now" is the same as "reconsider" aka "prioritize later"
 * - "done for now" should always be shown if "done" can't be shown (or we might not show any buttons!)
 */
export function TaskQuickActionsBar({
  t,
  allowReconsider = true,
}: TaskQuickActionsBarProps) {
  const completeTask = useCompleteTask(t);
  // const siblings = useTasksByProject(t.projectId).filter(isPlanned);
  // const { doNow, doNext, prioritizeLater } = useAvailableQuickActions(t, siblings);
  return (
    <div className={s.TaskQuickActionsBar}>
      {completeTask && (
        <Button primary onClick={completeTask}>
          {t.instanceOfProject ? 'Done for now' : 'Done'}
        </Button>
      )}
      {/* {postpone && <Button onClick={postpone}>Postpone</Button>} */}
      {/* {doNow && <Button onClick={doNow}>Do now</Button>} */}
      {/* {doNext && <Button onClick={doNext}>Do next</Button>} */}
      {/* {doLater && <Button onClick={doLater}>Do later</Button>} */}
      {/* {prioritizeLater && (allowReconsider || !completeTask) && <Button onClick={prioritizeLater}>Done for now</Button>} */}
    </div>
  );
}
