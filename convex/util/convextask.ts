import { NewTask, Task } from "../../src/types/task";
import { niceIdFromConvexId, niceIdToConvexId } from "../../src/utils/convex";
import { Document } from "../_generated/dataModel";

export function inflateTask(t: Document<'tasks'>): Task {
  return {
    ...t,
    _id: niceIdFromConvexId(t._id),
    parentId: t.parentId ? niceIdFromConvexId(t.parentId) : null,
  };
}

export function deflateTask(t: Task): Document<'tasks'> {
  return {
    ...t,
    _id: niceIdToConvexId('tasks', t._id),
    parentId: t.parentId ? niceIdToConvexId('tasks', t.parentId) : null,
  };
}

export function deflateNewTask(t: NewTask): Omit<Document<'tasks'>, '_id' | '_creationTime' | 'ownerId'> {
  return {
    ...t,
    parentId: t.parentId ? niceIdToConvexId('tasks', t.parentId) : null,
    displayOrder: t.displayOrder ?? null,
    urgentAt: t.urgentAt ?? null,
  };
}
