import { useTasksByParent } from "../db/hooks/taskstore";
import { useAvailableQuickActions, useCompleteTask } from "../hooks/quickactions";
import { isPlanned, Task } from "../types/task";
import { Button } from "./ui/Button";

export interface TaskQuickActionsBarProps {
  t: Task,
}

export function TaskQuickActionsBar({ t }: TaskQuickActionsBarProps) {
  const completeTask = useCompleteTask(t);
  const siblings = useTasksByParent(t.parentId).filter(isPlanned);
  const { doNow, doNext, postpone, doLater, prioritizeLater } = useAvailableQuickActions(t, siblings);
  return <div>
    {completeTask && <Button onClick={completeTask}> Complete</Button>}
    {postpone && <Button onClick={postpone}>Postpone</Button>}
    {doNow && <Button onClick={doNow}>Do now</Button>}
    {doNext && <Button onClick={doNext}>Do next</Button>}
    {doLater && <Button onClick={doLater}>Do later</Button>}
    {prioritizeLater && <Button onClick={prioritizeLater}>Reconsider</Button>}
  </div>
}
