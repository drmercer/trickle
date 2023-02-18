import { NiceId, randomNiceId } from '../utils/niceid';
import { UserId } from './user';

// NOTE: because this is a types file, it should not have any non-types dependency on Convex, etc.
// (Violating this might break the Bangle app.)

export type TaskId = NiceId<'tasks'>;

export function randomTaskId(): TaskId {
  return randomNiceId<'tasks'>();
}

export function isTempId(id: TaskId | string) {
  return String(id).endsWith('_temp');
}

export interface Task {
  readonly _id: TaskId
  /**
   * @deprecated Avoid using, this comes from Convex. Only use when imitating Convex (e.g in optimistic updates)
   */
  readonly _creationTime: number;
  readonly text: string
  readonly ownerId: UserId;
  readonly parentId: TaskId | null;
  readonly displayOrder: number | null
  readonly urgentAt: number | null
  readonly complete?: boolean
}

export interface PlannedTask extends Task {
  readonly displayOrder: number
}

export interface UrgentTask extends Task {
  readonly urgentAt: number
}

export function isPlanned(t: Task): t is PlannedTask {
  return t.displayOrder != null;
}

export function isUnplanned(t: Task): t is (Task & { displayOrder: null }) {
  return t.displayOrder == null;
}

export function isUrgent(t: Task): t is UrgentTask {
  return typeof t.urgentAt === 'number';
}

export function isNotUrgent(t: Task): boolean {
  return !isUrgent(t);
}

export interface TasksStore {
  open: Task[]
  planned: PlannedTask[]
  unplanned: Task[]
  scheduled: UrgentTask[]
  scheduledUnplanned: UrgentTask[]
  unscheduledUnplanned: Task[]
  byId: ReadonlyMap<TaskId, Task>;
  byParent: ReadonlyMap<TaskId | null, Task[]>;
}

export type NewTask = Omit<Partial<Task>, '_id' | 'ownerId'> & Pick<Task, 'text'>;

// On the Convex side of things, use deflateNewTask() instead
export function newTask(params: NewTask): Omit<Task, 'ownerId' | '_id' | '_creationTime'> {
  return {
    ...params,
    urgentAt: params.urgentAt ?? null,
    parentId: params.parentId ?? null,
    displayOrder: params.displayOrder ?? null,
  }
}

/**
 * @deprecated just use _id directly now that it's just a string :)
 */
export function sid(t: Task): TaskId {
  return t._id;
}

export type TaskUpdate = Omit<Partial<Task>, 'ownerId'> & Pick<Task, '_id'>;

export function sortByDisplayOrder(a: Task, b: Task) {
  if (b.displayOrder === null) {
    if (a.displayOrder === null) {
      // sort by creation time
      return a._creationTime - b._creationTime;
    } else {
      return -1;
    }
  } else if (a.displayOrder === null) {
    return 1;
  } else {
    return a.displayOrder - b.displayOrder;
  }
}

// Used in optimistic updates and in tests
export function applyUpdates(currentList: readonly Task[], updates: TaskUpdate[]) {
  return applyUpdatesWithoutSorting(currentList, updates)
    .sort(sortByDisplayOrder)
}

/**
 * Do not use this if you want the currentList to stay sorted by display order
 */
export function applyUpdatesWithoutSorting(currentList: readonly Task[], updates: TaskUpdate[]) {
  return currentList
    .map(t => {
      const update = updates.find(u => u._id === t._id);
      return !update ? t : {
        ...t,
        ...update,
      };
    });
}
