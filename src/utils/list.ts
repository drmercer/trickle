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

export function moveTaskToIdx(tasks: Task[], targetIdx: number, destIdx: number): TaskUpdate[] {
  let newDisplayOrder: number;
  if (targetIdx === destIdx) {
    return [];
  } else if (targetIdx < destIdx) {
    // move target after dest
    const beforeDisplayOrder = tasks[destIdx].displayOrder;
    const afterDisplayOrder = tasks[destIdx + 1]?.displayOrder ?? beforeDisplayOrder + 2; // +2 so the /2 makes it +1
    newDisplayOrder = (beforeDisplayOrder + afterDisplayOrder) / 2;
  } else {
    // move target before dest
    const afterDisplayOrder = tasks[destIdx].displayOrder;
    const beforeDisplayOrder = tasks[destIdx - 1]?.displayOrder ?? afterDisplayOrder - 2; // -2 so the /2 makes it -1
    newDisplayOrder = (beforeDisplayOrder + afterDisplayOrder) / 2;
  }

  return [
    {
      _id: tasks[targetIdx]._id,
      workspaceId: tasks[targetIdx].workspaceId,
      displayOrder: newDisplayOrder,
    }
  ];
}
