import {
  type Task,
  type TaskUpdatesAndAdditionsWithIds,
  applyUpdatesAndAdditions,
} from '../../types/task';

/**
 * Given a function `f` that computes task updates and additions (plus any arbitrary extra data) based on the current tasks list, this function ensures that applying the resulting updates and then running the computation again doesn't produce any further changes, to avoid infinite loops of computed updates.
 */
export function getSafeUpdates<R extends TaskUpdatesAndAdditionsWithIds>(
  open: Task[],
  f: (open: Task[]) => R,
): R {
  const result = f(open);

  const optimisticTasks = applyUpdatesAndAdditions(open, result);
  const repeatedCallResult = f(optimisticTasks);

  if (
    repeatedCallResult.updates.length !== 0 ||
    repeatedCallResult.additions.length !== 0
  ) {
    console.error('invariant failed', {
      f,
      open,
      result,
      repeatedCallResult,
    });
    throw new Error(
      'Failed invariant: safe updates should produce no updates on a repeat call',
    );
  }

  return result;
}
