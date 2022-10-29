import { Id } from "../../convex/_generated/dataModel"

export interface Task {
  _id: Id
  text: string
  projectId: string
  complete?: boolean
}
