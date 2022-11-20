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
  console.log('getDisplayOrderForMovingToIdx', {
    taskDOs: tasks.map(t => t.displayOrder),
    destIdx,
    fromIdx,
  });
  const InitialDisplayOrder = 1024;
  const InitialGap = 1024;
  const destTask: Task | undefined = tasks[destIdx];
  const endDisplayOrder = (tasks[tasks.length - 1]?.displayOrder ?? InitialDisplayOrder);
  if (fromIdx === destIdx) {
    console.log('getDisplayOrderForMovingToIdx result: same index')
    return destTask.displayOrder;
  } else if (!destTask) {
    console.log('getDisplayOrderForMovingToIdx result: move to end')
    // move to end
    return endDisplayOrder + InitialGap;
  } else if (destTask?.displayOrder === null) {
    if (tasks[destIdx - 1]?.displayOrder || null == null) {
      console.log('getDisplayOrderForMovingToIdx result: move to end of sorted section')
      // move to end of sorted section
      return endDisplayOrder + InitialGap;
    } else {
      console.log('getDisplayOrderForMovingToIdx result: move to unsorted section')
      // in unsorted section, clear displayOrder
      return null;
    }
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
