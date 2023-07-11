import { NewTask, Task } from "../../src/types/task";
import { UserId } from "../../src/types/user";
import { niceIdFromConvexId, niceIdToConvexId } from "../../src/utils/convex";
import { Doc } from "../_generated/dataModel";
import { assertNever } from '../../src/utils/assert';

export function inflateTask(t: Doc<'tasks'>): Task {
  // drop ownerId
  const { ownerId, ...task } = t;
  return {
    ...task,
    _id: niceIdFromConvexId(t._id),
    projectId: t.projectId ? niceIdFromConvexId(t.projectId) : null,
    instanceOfProject: t.instanceOfProject ? niceIdFromConvexId(t.instanceOfProject) : null,
    special: inflateSpecial(t.special),
    urgentAt: t.urgent?.at ?? t.urgentAt ?? null,
  };
}

function inflateSpecial(special: Doc<'tasks'>['special']): Task['special'] {
  const { type } = special || {};
  if (!special || !type) {
    return null;
  } else if (type === 'planning') {
    return {
      type,
      project: special.project && niceIdFromConvexId(special.project)
    }
  } else {
    assertNever(type);
  }
}

export function deflateTask(t: Task, ownerId: UserId): Doc<'tasks'> {
  return {
    ...t,
    _id: niceIdToConvexId('tasks', t._id),
    projectId: t.projectId ? niceIdToConvexId<'projects'>('projects', t.projectId) : null,
    instanceOfProject: t.instanceOfProject ? niceIdToConvexId<'projects'>('projects', t.instanceOfProject) : null,
    ownerId,
    special: deflateSpecial(t.special ?? null),
    urgent: t.urgentAt ? {
      at: t.urgentAt,
    } : undefined,
  };
}

export function deflateNewTask(t: NewTask): Omit<Doc<'tasks'>, '_id' | '_creationTime' | 'ownerId'> {
  return {
    ...t,
    projectId: t.projectId ? niceIdToConvexId<'projects'>('projects', t.projectId) : null,
    instanceOfProject: t.instanceOfProject ? niceIdToConvexId<'projects'>('projects', t.instanceOfProject) : null,
    displayOrder: t.displayOrder ?? null,
    urgentAt: t.urgentAt ?? null,
    urgent: t.urgentAt ? {
      at: t.urgentAt,
    } : undefined,
    special: deflateSpecial(t.special ?? null),
  };
}


function deflateSpecial(special: Task['special']): Doc<'tasks'>['special'] {
  const { type } = special || {};
  if (!special || !type) {
    return null;
  } else if (type === 'planning') {
    return {
      type,
      project: special.project && niceIdToConvexId('projects', special.project)
    }
  } else {
    assertNever(type);
  }
}
