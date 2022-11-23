import type { GenericId } from 'convex/values';
import { Id } from "../../convex/_generated/dataModel"

export type TaskId = GenericId<'tasks'>;

export function randomTaskId(): TaskId {
  return new Id('tasks', Math.random().toString(36));
}

export interface Task {
  readonly _id: TaskId
  readonly text: string
  readonly workspaceId: string
  readonly displayOrder: number | null
  readonly complete?: boolean
}

export interface PlannedTask extends Task {
  readonly displayOrder: number
}

export function isPlanned(t: Task): t is PlannedTask {
  return t.displayOrder != null;
}

export function isUnplanned(t: Task): t is (Task & { displayOrder: null }) {
  return t.displayOrder == null;
}

export interface NewTask {
  readonly workspaceId: string
  readonly text: string
  readonly displayOrder?: number | null
}

export function sid(t: Task): string {
  return t._id.toString();
}

// This has to include the workspaceId for optimistic updates to work...
export type TaskUpdate = Partial<Task> & Pick<Task, '_id' | 'workspaceId'>;

export function sortByDisplayOrder(a: Task, b: Task) {
  if (b.displayOrder === null) {
    if (a.displayOrder === null) {
      return 0;
    } else {
      return -1;
    }
  } else if (a.displayOrder === null) {
    return 1;
  } else {
    return a.displayOrder - b.displayOrder;
  }
}

// Used in optimistic updates and in tests
export function applyUpdates(currentList: readonly Task[], updates: TaskUpdate[]) {
  return currentList
    .map(t => {
      const update = updates.find(u => u._id === t._id);
      return !update ? t : {
        ...t,
        ...update,
      };
    })
    .sort(sortByDisplayOrder)
}
