import { Id } from "../../convex/_generated/dataModel"

export interface Task {
  _id: Id
  text: string
  workspaceId: string
  displayOrder: number
  complete?: boolean
}

// This has to include the workspaceId for optimistic updates to work...
export type TaskUpdate = Partial<Task> & Pick<Task, '_id' | 'workspaceId'>;

export function sortByDisplayOrder(a: Task, b: Task) {
  return a.displayOrder - b.displayOrder;
}
