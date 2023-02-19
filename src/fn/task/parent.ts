import { isPlanned, Task, TaskId } from "../../types/task";

export function headTaskAncestry(byParent: ReadonlyMap<string | null, Task[]>): Task[] {
  function getFirstDescendants(parentId: string | null): Task[] {
    const firstDescendant = byParent.get(parentId)?.filter(isPlanned)?.[0];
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

export function headTaskAncestryByList(tasks: Task[]) {
  function getFirstDescendants(parentId: TaskId | null): Task[] {
    const firstDescendant = tasks.find(t => t.parentId === parentId && isPlanned(t));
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
export function* ancestry(byId: ReadonlyMap<string, Task>, taskId: TaskId): Generator<Task, undefined, void> {
  let curr = byId.get(String(taskId)) ?? null;
  while (curr !== null) {
    yield curr;
    curr = (curr.parentId && byId.get(String(curr.parentId))) ?? null;
  }
  return;
}
