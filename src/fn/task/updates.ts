import { Task, TaskUpdate, applyUpdates } from "../../types/task";

export function getSafeUpdates<R>(
  open: readonly Task[],
  f: (open: readonly Task[]) => R,
  extractUpdates: (r: R) => TaskUpdate[],
): R {
  const result = f(open);

  const updates = extractUpdates(result);
  const updatedTasks = applyUpdates(open, updates);
  const repeatedCallResultUpdates = extractUpdates(f(updatedTasks));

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
