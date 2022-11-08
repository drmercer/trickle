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
  const destTask: Task | undefined = tasks[destIdx];
  const targetIdx = tasks.indexOf(targetTask);
  let newDisplayOrder: number;
  if (targetIdx === destIdx) {
    return [];
  } else if (!destTask) {
    // move to end
    const InitialDisplayOrder = 10000;
    return [{
      _id: targetTask._id,
      workspaceId: targetTask.workspaceId,
      displayOrder: tasks[tasks.length - 1]?.displayOrder ?? InitialDisplayOrder,
    }]
  } else if (destTask?.displayOrder === null) {
    // clear displayOrder
    return [{
      _id: targetTask._id,
      workspaceId: targetTask.workspaceId,
      displayOrder: null,
    }];
  } else if (targetIdx === -1 || targetIdx > destIdx) {
    // move target before dest
    const afterDisplayOrder = destTask.displayOrder;
    const beforeDisplayOrder = tasks[destIdx - 1]?.displayOrder ?? afterDisplayOrder - 2; // -2 so the /2 makes it -1
    newDisplayOrder = (beforeDisplayOrder + afterDisplayOrder) / 2;
  } else {
    // move target after dest
    const beforeDisplayOrder = destTask.displayOrder;
    const afterDisplayOrder = tasks[destIdx + 1]?.displayOrder ?? beforeDisplayOrder + 2; // +2 so the /2 makes it +1
    newDisplayOrder = (beforeDisplayOrder + afterDisplayOrder) / 2;
  }

  return [
    {
      _id: targetTask._id,
      workspaceId: targetTask.workspaceId,
      displayOrder: newDisplayOrder,
    }
  ];
}
