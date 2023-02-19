import { isPlanned, Task, TaskId } from "../../types/task";

export function headTaskAncestry(byParent: (parent: TaskId | null) => Task[]): Task[] {
  function getFirstDescendants(parentId: TaskId | null): Task[] {
    const firstDescendant = byParent(parentId).find(isPlanned);
    if (!firstDescendant) {
      return []
    } else {
      const rest = getFirstDescendants(firstDescendant._id);
      // practically equivalent to [firstDescendant, ...rest]
      rest.unshift(firstDescendant);
      return rest;
    }
  }
  return getFirstDescendants(null);
}

/**
 * Returns the given task followed by its parent, then grandparent, etc.
 */
export function* ancestry(byId: ReadonlyMap<TaskId, Task>, taskId: TaskId): Generator<Task, undefined, void> {
  let curr = byId.get(taskId) ?? null;
  while (curr !== null) {
    yield curr;
    curr = (curr.parentId && byId.get(curr.parentId)) ?? null;
  }
  return;
}
