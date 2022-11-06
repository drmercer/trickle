import { Id } from "../../convex/_generated/dataModel"

export interface Task {
  _id: Id
  text: string
  projectId: string
  displayOrder: number
  complete?: boolean
}

// This has to include the projectId for optimistic updates to work...
export type TaskUpdate = Partial<Task> & Pick<Task, '_id' | 'projectId'>;

export function sortByDisplayOrder(a: Task, b: Task) {
  return a.displayOrder - b.displayOrder;
}
