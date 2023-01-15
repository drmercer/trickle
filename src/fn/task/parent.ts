import { isPlanned, sid, Task, TaskId } from "../../types/task";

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
