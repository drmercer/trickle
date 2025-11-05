import { useTaskUpdateFor, useTaskUpdates } from '../db/hooks/task';
import type { PlannedTask, Task } from '../types/task';
import { moveTaskToIdx } from '../fn/task/plan';
import { useTaskStore } from '../db/hooks/taskstore';

export function useCompleteTask(
  task: Task | undefined | null,
  newComplete?: boolean,
) {
  const updateTask = useTaskUpdateFor(task);
  const store = useTaskStore();
  // only allow completing if there are at least two top-level tasks (or the root task is not a planning task)
  const canComplete =
    !!task &&
    (task.special?.type !== 'planning' ||
      (store.byParentId.get(undefined)?.filter((t) => !t.projectId).length ??
        0) > 1);
  if (!canComplete) {
    return undefined;
  } else {
    return () => updateTask({ complete: newComplete ?? !task?.complete });
  }
}

export function useTaskPosition(task: Task, plannedList: Task[]) {
  return {
    isCurrent: plannedList[0] === task,
    isNext: plannedList[1] === task,
    isLast: plannedList[plannedList.length - 1] === task,
    isPlanned: plannedList.includes(task),
  };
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
      updateTaskIndex(0);
    },
    doNext() {
      updateTaskIndex(1);
    },
    doLater() {
      updateTaskIndex(plannedList.length);
    },
    prioritizeLater() {
      updateTask({ displayOrder: null });
    },
  };
}

export function useAvailableQuickActions(
  task: Task,
  plannedList: PlannedTask[],
) {
  const { isCurrent, isNext, isLast, isPlanned } = useTaskPosition(
    task,
    plannedList,
  );
  const { doNow, doNext, doLater, prioritizeLater } = useQuickActions(
    task,
    plannedList,
  );

  return {
    doNow: !isCurrent ? doNow : undefined,
    doNext: !isCurrent && !isNext && plannedList.length ? doNext : undefined,
    postpone: isCurrent && plannedList.length > 1 ? doNext : undefined,
    doLater: !isPlanned ? doLater : undefined,
    prioritizeLater: isPlanned ? prioritizeLater : undefined,
  };
}
