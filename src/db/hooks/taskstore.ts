import { useContext } from "react";
import { TaskStoreContext } from "../../context/taskstore";
import { last } from "../../fn/generic/array";
import { isPlanned, sid, Task, TaskId, TasksStore } from "../../types/task";

export function useTaskStore(): TasksStore {
  const store = useContext(TaskStoreContext);
  if (!store) {
    throw new Error('This component must only be used inside a TaskStoreProvider!')
  }
  return store;
}

export function useTasksByParent(parentId: TaskId | string | null): Task[] {
  const { byParent } = useTaskStore();
  return byParent.get(parentId ? String(parentId) : null) ?? [];
}

export function useTaskById(taskId: TaskId | string): Task
export function useTaskById(taskId: TaskId | string | null | undefined): Task | undefined
export function useTaskById(taskId: TaskId | string | null | undefined): Task | undefined {
  const { byId } = useTaskStore();
  if (!taskId) {
    return undefined;
  }
  const task = byId.get(String(taskId));
  if (!task) {
    throw new Error(`Task '{taskId}' not found!`)
  }
  return task;
}

export function useHeadTaskAncestry(): Task[] {
  const { byParent } = useTaskStore();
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
