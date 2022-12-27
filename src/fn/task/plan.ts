import { applyUpdates, applyUpdatesWithoutSorting, isPlanned, PlannedTask, sid, Task, TaskUpdate } from "../../types/task";
import { arrayEqual, isNotIn } from "../generic/array";

const InitialDisplayOrder = 1024;
const InitialGap = 1024;

/**
 * Moves the given tasks to the top of the given plan, but only if they're not already there
 */
export function moveTasksToTop(plan: readonly PlannedTask[], moveToTop: readonly Task[]): TaskUpdate[] {
  const updates = _moveTasksToTop(plan, moveToTop);
  if (process.env.NODE_ENV === 'development') {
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
    moveToTop.map(sid),
    plan.slice(0, moveToTop.length).map(sid),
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

export function moveTaskToIdx(tasks: PlannedTask[], targetTask: Task, destIdx: number): TaskUpdate[] {
  const targetIdxOrNegOne = tasks.findIndex(t => sid(t) === sid(targetTask));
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
export function getDisplayOrderForMovingToIdx(tasks: PlannedTask[], destIdx: number, fromIdx?: number): number | null {
  console.log('getDisplayOrderForMovingToIdx', {
    taskDOs: tasks.map(t => t.displayOrder),
    destIdx,
    fromIdx,
  });
  const destTask: PlannedTask | undefined = tasks[destIdx];
  const endDisplayOrder = (tasks[tasks.length - 1]?.displayOrder ?? InitialDisplayOrder);
  if (fromIdx === destIdx) {
    console.log('getDisplayOrderForMovingToIdx result: same index')
    return destTask.displayOrder;
  } else if (!destTask) {
    console.log('getDisplayOrderForMovingToIdx result: move to end')
    // move to end
    return endDisplayOrder + InitialGap;
  } else if (fromIdx === undefined || fromIdx > destIdx) {
    // move target before dest
    const afterDisplayOrder = destTask.displayOrder;
    const beforeDisplayOrder = tasks[destIdx - 1]?.displayOrder ?? afterDisplayOrder - (InitialGap * 2); // *2 to cancel out the /2
    const result = (beforeDisplayOrder + afterDisplayOrder) / 2;
    console.log('getDisplayOrderForMovingToIdx result: move to spot before dest', result);
    return result;
  } else {
    // move target after dest
    const beforeDisplayOrder = destTask.displayOrder;
    const afterDisplayOrder = tasks[destIdx + 1]?.displayOrder ?? beforeDisplayOrder + (InitialGap * 2); // *2 to cancel out the /2
    const result = (beforeDisplayOrder + afterDisplayOrder) / 2;
    console.log('getDisplayOrderForMovingToIdx result: move to spot after dest', result);
    return result;
  }
}

export function headTaskAncestry(byParent: ReadonlyMap<string | null, Task[]>): Task[] {
  function getFirstDescendants(parentId: string | null): Task[] {
    const firstDescendant = byParent.get(parentId)?.filter(isPlanned)?.[0];
    if (!firstDescendant) {
      return []
    } else {
      return [firstDescendant, ...getFirstDescendants(sid(firstDescendant))];
    }
  }
  return getFirstDescendants(null);
}
