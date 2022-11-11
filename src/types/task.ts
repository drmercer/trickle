import { Id } from "../../convex/_generated/dataModel"

export type TaskId = Id;

export function randomTaskId(): TaskId {
  return new Id('tasks', Math.random().toString(36));
}

export interface Task {
  _id: TaskId
  text: string
  workspaceId: string
  displayOrder: number | null
  complete?: boolean
}

export interface NewTask {
  workspaceId: string
  text: string
  displayOrder?: number | null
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
