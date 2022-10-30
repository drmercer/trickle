import { Id } from "../../convex/_generated/dataModel"

export interface Task {
  _id: Id
  text: string
  projectId: string
  displayOrder: number
  complete?: boolean
}

export function sortByDisplayOrder(a: Task, b: Task) {
  return a.displayOrder - b.displayOrder;
}
