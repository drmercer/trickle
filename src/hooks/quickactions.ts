import { useTaskUpdateFor, useTaskUpdates } from '../db/react/hooks';
import { Task } from '../types/task';
import { moveTaskToIdx } from '../utils/list';

export function useCompleteTask(task: Task, newComplete?: boolean) {
  const updateTask = useTaskUpdateFor(task);

  return () => updateTask({ complete: newComplete ?? !task.complete });
}

export function useTaskPosition(task: Task, plannedList: Task[]) {
  return {
    isCurrent: plannedList[0] === task,
    isNext: plannedList[1] === task,
    isLast: plannedList[plannedList.length - 1] === task,
  }
}

export function useQuickActions(task: Task, plannedList: Task[]) {
  const updateTasks = useTaskUpdates();

  async function updateTaskIndex(newIndex: number) {
    const updates = moveTaskToIdx(plannedList, task, newIndex);
    console.log(`update task index to ${newIndex}:`, updates);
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
    }
  }
}

export function useAvailableQuickActions(task: Task, plannedList: Task[]) {
  const { isCurrent, isNext, isLast } = useTaskPosition(task, plannedList);
  const { doNow, doNext, doLater } = useQuickActions(task, plannedList);

  return {
    doNow: !isCurrent ? doNow : undefined,
    doNext: (!isCurrent && !isNext && plannedList.length) ? doNext : undefined,
    postpone: (isCurrent && plannedList.length > 1) ? doNext : undefined,
    doLater: (!isLast && plannedList.length > 1) ? doLater : undefined,
  }
}
