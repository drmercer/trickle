import { Task, TaskUpdate, applyUpdates } from "../../types/task";

export function getSafeUpdates(
  open: readonly Task[],
  f: (open: readonly Task[]) => TaskUpdate[],
): TaskUpdate[] {
  return getSafeUpdatesPlus<TaskUpdate[]>(open, f, x => x);
}

export function getSafeUpdatesPlus<R>(
  open: readonly Task[],
  f: (open: readonly Task[]) => R,
  extractUpdates: (r: R) => readonly TaskUpdate[],
): R {
  const result = f(open);

  const updates = extractUpdates(result);
  const optimisticTasks = applyUpdates(open, updates);
  const repeatedCallResultUpdates = extractUpdates(f(optimisticTasks));

  if (repeatedCallResultUpdates.length !== 0) {
    console.error('invariant failed', {
      f,
      open,
      updates,
      repeatedCallResultUpdates,
    })
    throw new Error('Failed invariant: safe updates should produce no updates on a repeat call');
  }

  return result;
}
