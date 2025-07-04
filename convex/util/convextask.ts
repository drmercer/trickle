import type { NewTask, Task } from '../../src/types/task';
import type { UserId } from '../../src/types/user';
import type { Doc } from '../_generated/dataModel';
import { assertNever } from '../../src/utils/assert';

export function inflateTask(t: Doc<'tasks'>): Task {
  // drop ownerId
  const { ownerId, ...task } = t;
  return {
    ...task,
    parentId: t.parentId ? t.parentId : undefined,
    projectId: t.projectId ? t.projectId : null,
    instanceOfProject: t.instanceOfProject ? t.instanceOfProject : null,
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
      project: special.project && special.project,
    };
  } else {
    assertNever(type);
  }
}

export function deflateTask(t: Task, ownerId: UserId): Doc<'tasks'> {
  return {
    ...t,
    ownerId,
    special: deflateSpecial(t.special ?? null),
  };
}

export function deflateNewTask(
  t: NewTask,
): Omit<Doc<'tasks'>, '_id' | '_creationTime' | 'ownerId'> {
  return {
    ...t,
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
      project: special.project,
    };
  } else {
    assertNever(type);
  }
}
