import { useTaskUpdateFor, useTaskUpdates } from '../db/hooks/task';
import { PlannedTask, Task } from '../types/task';
import { moveTaskToIdx } from '../fn/task/plan';

export function useCompleteTask(task: Task, newComplete?: boolean) {
  const updateTask = useTaskUpdateFor(task);
  // TODO simplify this, since (I think) we no longer have a "can't complete" case now that we have projects
  const canComplete = true;
  if (!canComplete) {
    return undefined;
  } else {
    return () => updateTask({ complete: newComplete ?? !task.complete });
  }
}

export function useTaskPosition(task: Task, plannedList: Task[]) {
  return {
    isCurrent: plannedList[0] === task,
    isNext: plannedList[1] === task,
    isLast: plannedList[plannedList.length - 1] === task,
    isPlanned: plannedList.includes(task),
  }
}

export function useQuickActions(task: Task, plannedList: PlannedTask[]) {
  const updateTask = useTaskUpdateFor(task);
  const updateTasks = useTaskUpdates();

  async function updateTaskIndex(newIndex: number) {
    const updates = moveTaskToIdx(plannedList, task, newIndex);
    await updateTasks(updates);
  }

  return {
    doNow() {
      updateTaskIndex(0)
    },
    doNext() {
      updateTaskIndex(1)
    },
    doLater() {
      updateTaskIndex(plannedList.length)
    },
    prioritizeLater() {
      updateTask({ displayOrder: null })
    },
  }
}

export function useAvailableQuickActions(task: Task, plannedList: PlannedTask[]) {
  const { isCurrent, isNext, isLast, isPlanned } = useTaskPosition(task, plannedList);
  const { doNow, doNext, doLater, prioritizeLater } = useQuickActions(task, plannedList);

  return {
    doNow: !isCurrent ? doNow : undefined,
    doNext: (!isCurrent && !isNext && plannedList.length) ? doNext : undefined,
    postpone: (isCurrent && plannedList.length > 1) ? doNext : undefined,
    doLater: !isPlanned ? doLater : undefined,
    prioritizeLater: (isPlanned) ? prioritizeLater : undefined,
  }
}
