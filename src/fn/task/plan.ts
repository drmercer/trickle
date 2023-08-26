import { applyUpdates, applyUpdatesWithoutSorting, isPlanned, PlannedTask, Task, TaskUpdate } from "../../types/task";
import { arrayEqual, isNotIn } from "../generic/array";

/**
 * Moves the given tasks to the top of the given plan, but only if they're not already there
 */
export function moveTasksToTop(plan: readonly PlannedTask[], moveToTop: readonly Task[]): TaskUpdate[] {
  const updates = _moveTasksToTop(plan, moveToTop);
  // @ts-ignore
  if (import.meta.env?.NODE_ENV === 'development') {
    // Check invariant: calling again should do nothing

    const planTasks: readonly Task[] = plan; // necessary to loosen type
    // concat moveToTop at end so that we verify they actually move all the way to the top
    const allTasks = planTasks.filter(isNotIn(moveToTop)).concat(moveToTop);

    const updatedPlan = applyUpdates(allTasks, updates).filter(isPlanned);
    const updatedMoveToTop = applyUpdatesWithoutSorting(moveToTop, updates);
    const repeatedCallResult = _moveTasksToTop(updatedPlan, updatedMoveToTop);

    if (repeatedCallResult.length !== 0) {
      console.error('moveTasksToTop invariant failed', {
        plan,
        moveToTop,
        updates,
        updatedPlan,
        updatedMoveToTop,
        repeatedCallResult,
      })
      throw new Error('Failed invariant: moveTasksToTop should produce no updates on a repeat call');
    }
  }
  return updates;
}

function _moveTasksToTop(plan: readonly PlannedTask[], moveToTop: readonly Task[]): TaskUpdate[] {
  const alreadyAtTop = arrayEqual(
    moveToTop.map(t => t._id),
    plan.slice(0, moveToTop.length).map(t => t._id),
  );
  if (alreadyAtTop) {
    // The tasks are already at the at top!
    return [];
  }
  const lowestDisplayOrder = plan
    .find(t => !moveToTop.includes(t))
    ?.displayOrder ?? InitialDisplayOrder;
  return moveToTop
    .slice()
    .reverse() // reverse so i increases for earlier tasks
    .map<TaskUpdate>((u, i) => ({
      _id: u._id,
      displayOrder: lowestDisplayOrder - (i + 1) * InitialGap,
    }), []);
}

const InitialDisplayOrder = 1023; // 1 less to make it less likely to end up with a 0 displayOrder, as a "defense in depth" against falsy bugs
export const InitialGap = 1024;

export type HasDisplayOrder = {
  displayOrder: number
}

export type HasId<ID extends string> = {
  _id: ID
}

export type HasIdAndDisplayOrder<ID extends string> = HasId<ID> & HasDisplayOrder;

export function moveTaskToIdx<ID extends string>(tasks: HasIdAndDisplayOrder<ID>[], targetTask: HasId<ID>, destIdx: number): HasIdAndDisplayOrder<ID>[] {
  const targetIdxOrNegOne = tasks.findIndex(t => t._id === targetTask._id);
  const targetIdx = targetIdxOrNegOne === -1 ? undefined : targetIdxOrNegOne;
  const newDisplayOrder = getDisplayOrderForMovingToIdx(tasks, destIdx, targetIdx);

  return [
    {
      _id: targetTask._id,
      displayOrder: newDisplayOrder,
    }
  ];
}

// TODO things like "Do next" repeatedly can make the display order get so small this stops working. Ideas:
// * Normalize the display orders occasionally (e.g. when the list is loaded?)
// * In `moveTaskToIdx`, if the smallest gap is too small, renormalize the whole list
export function getDisplayOrderForMovingToIdx(tasks: HasDisplayOrder[], destIdx: number, fromIdx?: number): number {
  const destTask: { displayOrder: number } | undefined = tasks[destIdx];
  const endDisplayOrder = (tasks[tasks.length - 1]?.displayOrder ?? InitialDisplayOrder);
  if (fromIdx === destIdx) {
    return destTask.displayOrder;
  } else if (!destTask) {
    // move to end
    return endDisplayOrder + InitialGap;
  } else if (fromIdx === undefined || fromIdx > destIdx) {
    // move target before dest
    const afterDisplayOrder = destTask.displayOrder;
    const beforeDisplayOrder = tasks[destIdx - 1]?.displayOrder ?? afterDisplayOrder - (InitialGap * 2); // *2 to cancel out the /2
    const result = (beforeDisplayOrder + afterDisplayOrder) / 2;
    return result;
  } else {
    // move target after dest
    const beforeDisplayOrder = destTask.displayOrder;
    const afterDisplayOrder = tasks[destIdx + 1]?.displayOrder ?? beforeDisplayOrder + (InitialGap * 2); // *2 to cancel out the /2
    const result = (beforeDisplayOrder + afterDisplayOrder) / 2;
    return result;
  }
}

export function sortItemsByDisplayOrder(a: HasDisplayOrder, b: HasDisplayOrder) {
  return a.displayOrder - b.displayOrder;
}
