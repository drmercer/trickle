import { NewTask, Task } from "../../src/types/task";
import { UserId } from "../../src/types/user";
import { niceIdFromConvexId, niceIdToConvexId } from "../../src/utils/convex";
import { Document } from "../_generated/dataModel";

export function inflateTask(t: Document<'tasks'>): Task {
  // drop ownerId
  const { ownerId, ...task } = t;
  return {
    ...task,
    _id: niceIdFromConvexId(t._id),
    parentId: t.parentId ? niceIdFromConvexId(t.parentId) : null,
  };
}

export function deflateTask(t: Task, ownerId: UserId): Document<'tasks'> {
  return {
    ...t,
    _id: niceIdToConvexId('tasks', t._id),
    parentId: t.parentId ? niceIdToConvexId('tasks', t.parentId) : null,
    ownerId,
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
