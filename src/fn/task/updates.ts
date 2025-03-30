import { type Task, type TaskUpdate, applyUpdates } from '../../types/task';

export function getSafeUpdates(
  open: Task[],
  f: (open: Task[]) => TaskUpdate[],
): TaskUpdate[] {
  return getSafeUpdatesPlus<TaskUpdate[]>(open, f, (x) => x);
}

export function getSafeUpdatesPlus<R>(
  open: Task[],
  f: (open: Task[]) => R,
  extractUpdates: (r: R) => TaskUpdate[],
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
    });
    throw new Error(
      'Failed invariant: safe updates should produce no updates on a repeat call',
    );
  }

  return result;
}
