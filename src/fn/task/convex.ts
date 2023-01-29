import { Id } from "../../../convex/_generated/dataModel";
import { TaskId } from "../../types/task";

export function randomTaskId(): TaskId {
  return new Id('tasks', Math.random().toString(36) + '_temp');
}
