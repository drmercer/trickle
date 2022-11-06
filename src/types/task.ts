import { Id } from "../../convex/_generated/dataModel"

export interface Task {
  _id: Id
  text: string
  workspaceId: string
  displayOrder: number | null
  complete?: boolean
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
