import { useAvailableQuickActions, useCompleteTask } from "../hooks/quickactions";
import { PlannedTask, Task } from "../types/task";

export interface TaskQuickActionsBarProps {
  t: Task,
  plan: PlannedTask[],
}

export function TaskQuickActionsBar({ t, plan }: TaskQuickActionsBarProps) {
  const completeTask = useCompleteTask(t);
  const { doNow, doNext, postpone, doLater, prioritizeLater } = useAvailableQuickActions(t, plan);
  return <div>
    {completeTask && <button onClick={completeTask}> Complete</button>}
    {postpone && <button onClick={postpone}>Postpone</button>}
    {doNow && <button onClick={doNow}>Do now</button>}
    {doNext && <button onClick={doNext}>Do next</button>}
    {doLater && <button onClick={doLater}>Do later</button>}
    {prioritizeLater && <button onClick={prioritizeLater}>Reconsider</button>}
  </div>
}
