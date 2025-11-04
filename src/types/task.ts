import type { Project, ProjectId } from './project';
import type { Doc, Id } from '../../convex/_generated/dataModel';
import { tempId, isTempId, type TempId } from '../types/convexid';

// NOTE: because this is a types file, it should not have any non-types dependency on Convex, etc.
// (Violating this might break the Bangle app.)

/** @deprecated Replace with RealTaskId (if you know it's not a temp ID) or TaskId (if it might be a temp ID) as appropriate */
export type UnsafeTaskId = Id<'tasks'>;

/** @deprecated */
export function newTempTaskIdDEPRECATED(): UnsafeTaskId {
  return tempId('tasks') as UnsafeTaskId;
}

/** @deprecated */
export function isTempTaskIdDEPRECATED(id: UnsafeTaskId | string) {
  return isTempId('tasks', id);
}

export type TempTaskId = TempId<'tasks'>;
export type RealTaskId = Id<'tasks'>;
export type TaskId = RealTaskId | TempTaskId;

export function newTempTaskId(): TempTaskId {
  return tempId('tasks');
}

export function isTempTaskId(id: TaskId | string): id is TempTaskId {
  return isTempId('tasks', id);
}

export interface TaskTiming {
  readonly at: number;
  readonly appliedAt?: number;
}

export interface Task extends Omit<Doc<'tasks'>, 'ownerId'> {}

export interface PlannedTask extends Task {
  readonly displayOrder: number;
}

export interface UrgentTask extends Task {
  readonly urgent: NonNullable<Task['urgent']>;
}

export function isPlanned(t: Task): t is PlannedTask {
  return t.displayOrder != null;
}

export function isUnplanned(t: Task): t is Task & { displayOrder: null } {
  return t.displayOrder == null;
}

export function isUrgent(t: Task): t is UrgentTask {
  return !!t.urgent;
}

export function isNotUrgent(t: Task): boolean {
  return !isUrgent(t);
}

export interface TasksStore {
  open: Task[];
  planned: PlannedTask[];
  unplanned: Task[];
  scheduled: UrgentTask[];
  scheduledUnplanned: UrgentTask[];
  unscheduledUnplanned: Task[];
  byId: ReadonlyMap<UnsafeTaskId, Task>;
  byParentId: ReadonlyMap<UnsafeTaskId | undefined, Task[]>;
  /** @deprecated */
  byProject: ReadonlyMap<ProjectId | null, Task[]>;
  /** @deprecated */
  projects: Project[];
}

export type NewTask = Omit<Partial<Task>, '_id'> & Pick<Task, 'text'>;

export type NewTaskWithTempId = NewTask & { tempId: UnsafeTaskId };

// Used in optimistic updates and in tests
// On the Convex side of things, use deflateNewTask() instead
// TODO: make all nullable fields optional instead of nullable
export function fillNewTask(
  params: NewTask,
): Omit<Task, '_id' | '_creationTime'> {
  return {
    ...params,
    urgent: params.urgent ?? undefined,
    projectId: params.projectId ?? null,
    instanceOfProject: params.instanceOfProject ?? null,
    displayOrder: params.displayOrder ?? null,
    special: params.special ?? null,
  };
}

export type TaskUpdate = Partial<Task> & Pick<Task, '_id'>;

export interface TaskUpdatesAndAdditions {
  updates: TaskUpdate[];
  additions: NewTask[];
}

export interface TaskUpdatesAndAdditionsWithIds
  extends TaskUpdatesAndAdditions {
  additions: NewTaskWithTempId[];
}

export function sortByDisplayOrder(a: Task, b: Task) {
  if (!isPlanned(b)) {
    if (!isPlanned(a)) {
      // sort by creation time
      return a._creationTime - b._creationTime;
    } else {
      return -1;
    }
  } else if (!isPlanned(a)) {
    return 1;
  } else {
    // TODO(someday) use sortItemsByDisplayOrder for this
    return a.displayOrder - b.displayOrder;
  }
}

// Used in optimistic updates and in tests
export function applyUpdates(
  currentList: Task[],
  updates: TaskUpdate[],
): Task[] {
  return applyUpdatesWithoutSorting(currentList, updates).sort(
    sortByDisplayOrder,
  );
}

// Used in optimistic updates and in tests
export function applyUpdatesAndAdditions(
  currentList: Task[],
  changes: TaskUpdatesAndAdditionsWithIds,
): Task[] {
  const { updates, additions } = changes;
  const updatedList = applyUpdatesWithoutSorting(currentList, updates);
  const newTasks: Task[] = additions.map((a) => ({
    ...fillNewTask(a),
    _id: a.tempId,
    _creationTime: Date.now(),
  }));
  return updatedList.concat(newTasks).sort(sortByDisplayOrder);
}

/**
 * Do not use this if you want the currentList to stay sorted by display order
 */
export function applyUpdatesWithoutSorting(
  currentList: Task[],
  updates: TaskUpdate[],
) {
  return currentList.map((t): Task => {
    // apply all updates (don't assume there's at most one update for each task)
    return updates
      .filter((u) => u._id === t._id)
      .reduce<Task>((t, u) => ({ ...t, ...u }), t);
  });
}
