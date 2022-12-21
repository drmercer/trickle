import { useTasksByParent } from "../db/hooks/taskstore";
import { useAvailableQuickActions, useCompleteTask } from "../hooks/quickactions";
import { isPlanned, Task } from "../types/task";

export interface TaskQuickActionsBarProps {
  t: Task,
}

export function TaskQuickActionsBar({ t }: TaskQuickActionsBarProps) {
  const completeTask = useCompleteTask(t);
  const siblings = useTasksByParent(t.parentId).filter(isPlanned);
  const { doNow, doNext, postpone, doLater, prioritizeLater } = useAvailableQuickActions(t, siblings);
  return <div>
    {completeTask && <button onClick={completeTask}> Complete</button>}
    {postpone && <button onClick={postpone}>Postpone</button>}
    {doNow && <button onClick={doNow}>Do now</button>}
    {doNext && <button onClick={doNext}>Do next</button>}
    {doLater && <button onClick={doLater}>Do later</button>}
    {prioritizeLater && <button onClick={prioritizeLater}>Reconsider</button>}
  </div>
}
