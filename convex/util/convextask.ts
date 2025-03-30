import type { NewTask, Task } from '../../src/types/task';
import type { UserId } from '../../src/types/user';
import { niceIdFromConvexId, niceIdToConvexId } from '../../src/utils/convex';
import type { Doc } from '../_generated/dataModel';
import { assertNever } from '../../src/utils/assert';

export function inflateTask(t: Doc<'tasks'>): Task {
  // drop ownerId
  const { ownerId, ...task } = t;
  return {
    ...task,
    _id: niceIdFromConvexId(t._id),
    parentId: t.parentId ? niceIdFromConvexId(t.parentId) : undefined,
    projectId: t.projectId ? niceIdFromConvexId(t.projectId) : null,
    instanceOfProject: t.instanceOfProject
      ? niceIdFromConvexId(t.instanceOfProject)
      : null,
    special: inflateSpecial(t.special),
    urgent: t.urgent,
    doable: t.doable,
  };
}

function inflateSpecial(special: Doc<'tasks'>['special']): Task['special'] {
  const { type } = special || {};
  if (!special || !type) {
    return null;
  } else if (type === 'planning') {
    return {
      type,
      project: special.project && niceIdFromConvexId(special.project),
    };
  } else {
    assertNever(type);
  }
}

export function deflateTask(t: Task, ownerId: UserId): Doc<'tasks'> {
  return {
    ...t,
    parentId: t.parentId
      ? niceIdToConvexId<'tasks'>('tasks', t.parentId)
      : null,
    _id: niceIdToConvexId('tasks', t._id),
    projectId: t.projectId
      ? niceIdToConvexId<'projects'>('projects', t.projectId)
      : null,
    instanceOfProject: t.instanceOfProject
      ? niceIdToConvexId<'projects'>('projects', t.instanceOfProject)
      : null,
    ownerId,
    special: deflateSpecial(t.special ?? null),
  };
}

export function deflateNewTask(
  t: NewTask,
): Omit<Doc<'tasks'>, '_id' | '_creationTime' | 'ownerId'> {
  return {
    ...t,
    parentId: t.parentId
      ? niceIdToConvexId<'tasks'>('tasks', t.parentId)
      : null,
    projectId: t.projectId
      ? niceIdToConvexId<'projects'>('projects', t.projectId)
      : null,
    instanceOfProject: t.instanceOfProject
      ? niceIdToConvexId<'projects'>('projects', t.instanceOfProject)
      : null,
    displayOrder: t.displayOrder ?? null,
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
      project: special.project && niceIdToConvexId('projects', special.project),
    };
  } else {
    assertNever(type);
  }
}
