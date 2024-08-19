import { NewTask, Task } from '../../src/types/task';
import { UserId } from '../../src/types/user';
import { Doc } from '../_generated/dataModel';

export function inflateTask(t: Doc<'tasks'>): Task {
  // drop ownerId
  const { ownerId, ...task } = t;
  return {
    ...task,
    projectId: t.projectId ?? null,
    instanceOfProject: t.instanceOfProject ?? null,
    special: t.special ?? null,
    urgent: t.urgent,
    doable: t.doable,
  };
}

export function deflateTask(t: Task, ownerId: UserId): Doc<'tasks'> {
  return {
    ...t,
    ownerId,
  };
}

export function deflateNewTask(
  t: NewTask,
): Omit<Doc<'tasks'>, '_id' | '_creationTime' | 'ownerId'> {
  return {
    ...t,
    displayOrder: t.displayOrder ?? null,
  };
}
