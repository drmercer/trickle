import { sortByDisplayOrder, Task, TaskUpdate } from "../types/task";

export function moveTasksTo(
  tasks: Task[],
  startDisplayOrder: number,
): TaskUpdate[] {
  return tasks
    .slice()
    .sort(sortByDisplayOrder)
    .map((t, i) => ({
      ...t,
      displayOrder: startDisplayOrder + i
    }))
}

export function moveTaskToIdx(tasks: Task[], targetTask: Task, destIdx: number): TaskUpdate[] {
  const targetIdxOrNegOne = tasks.indexOf(targetTask);
  const targetIdx = targetIdxOrNegOne === -1 ? undefined : targetIdxOrNegOne;
  const newDisplayOrder = getDisplayOrderForMovingToIdx(tasks, destIdx, targetIdx);

  return [
    {
      _id: targetTask._id,
      workspaceId: targetTask.workspaceId,
      displayOrder: newDisplayOrder,
    }
  ];
}

// TODO things like "Do next" repeatedly can make the display order get so small this stops working. Ideas:
// * Normalize the display orders occasionally (e.g. when the list is loaded?)
export function getDisplayOrderForMovingToIdx(tasks: Task[], destIdx: number, fromIdx?: number): number | null {
  const InitialDisplayOrder = 1024;
  const InitialGap = 1024;
  const destTask: Task | undefined = tasks[destIdx];
  const endDisplayOrder = (tasks[tasks.length - 1]?.displayOrder ?? InitialDisplayOrder);
  if (fromIdx === destIdx) {
    return destTask.displayOrder;
  } else if (!destTask) {
    // move to end
    return endDisplayOrder + InitialGap;
  } else if (destTask?.displayOrder === null) {
    if (tasks[destIdx - 1]?.displayOrder || null == null) {
      // move to end of sorted section
      return endDisplayOrder + InitialGap;
    } else {
      // in unsorted section, clear displayOrder
      return null;
    }
  } else if (fromIdx === undefined || fromIdx > destIdx) {
    // move target before dest
    const afterDisplayOrder = destTask.displayOrder;
    const beforeDisplayOrder = tasks[destIdx - 1]?.displayOrder ?? afterDisplayOrder - (InitialGap * 2); // *2 to cancel out the /2
    return (beforeDisplayOrder + afterDisplayOrder) / 2;
  } else {
    // move target after dest
    const beforeDisplayOrder = destTask.displayOrder;
    const afterDisplayOrder = tasks[destIdx + 1]?.displayOrder ?? beforeDisplayOrder + (InitialGap * 2); // *2 to cancel out the /2
    return (beforeDisplayOrder + afterDisplayOrder) / 2;
  }
}
