import { NewTask, Task } from "../../src/types/task";
import { UserId } from "../../src/types/user";
import { niceIdFromConvexId, niceIdToConvexId } from "../../src/utils/convex";
import { Doc } from "../_generated/dataModel";

export function inflateTask(t: Doc<'tasks'>): Task {
  // drop ownerId
  const { ownerId, ...task } = t;
  return {
    ...task,
    _id: niceIdFromConvexId(t._id),
    projectId: t.projectId ? niceIdFromConvexId(t.projectId) : null,
    instanceOfProject: t.instanceOfProject ? niceIdFromConvexId(t.instanceOfProject) : null,
  };
}

export function deflateTask(t: Task, ownerId: UserId): Doc<'tasks'> {
  return {
    ...t,
    _id: niceIdToConvexId('tasks', t._id),
    projectId: t.projectId ? niceIdToConvexId<'projects'>('projects', t.projectId) : null,
    instanceOfProject: t.instanceOfProject ? niceIdToConvexId<'projects'>('projects', t.instanceOfProject) : null,
    ownerId,
  };
}

export function deflateNewTask(t: NewTask): Omit<Doc<'tasks'>, '_id' | '_creationTime' | 'ownerId'> {
  return {
    ...t,
    projectId: t.projectId ? niceIdToConvexId<'projects'>('projects', t.projectId) : null,
    instanceOfProject: t.instanceOfProject ? niceIdToConvexId<'projects'>('projects', t.instanceOfProject) : null,
    displayOrder: t.displayOrder ?? null,
    urgentAt: t.urgentAt ?? null,
  };
}
