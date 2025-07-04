import type { Project, ProjectId } from './project';
import type { Id } from '../../convex/_generated/dataModel';
import { tempId, isTempId } from '../types/convexid';

// NOTE: because this is a types file, it should not have any non-types dependency on Convex, etc.
// (Violating this might break the Bangle app.)

export type TaskId = Id<'tasks'>;

export function newTempTaskId(): TaskId {
  return tempId('tasks');
}

export function isTempTaskId(id: TaskId | string) {
  return isTempId('tasks', id);
}

export interface TaskTiming {
  readonly at: number;
  readonly appliedAt?: number;
}

export interface Task {
  readonly _id: TaskId;
  /**
   * @deprecated Avoid using, this comes from Convex. Only use when imitating Convex (e.g in optimistic updates)
   */
  readonly _creationTime: number;
  readonly text: string;
  readonly displayOrder: number | null;
  readonly parentId?: TaskId;
  readonly urgent?: TaskTiming;
  readonly doable?: TaskTiming;
  readonly complete?: boolean;
  readonly special: null | {
    type: 'planning';
    project: ProjectId | null;
  };
  /** @deprecated */
  readonly projectId: ProjectId | null;
  /** @deprecated */
  readonly instanceOfProject: ProjectId | null;
}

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
  byId: ReadonlyMap<TaskId, Task>;
  byParentId: ReadonlyMap<TaskId | undefined, Task[]>;
  /** @deprecated */
  byProject: ReadonlyMap<ProjectId | null, Task[]>;
  /** @deprecated */
  projects: Project[];
}

export type NewTask = Omit<Partial<Task>, '_id'> & Pick<Task, 'text'>;

// Used in optimistic updates and in tests
// On the Convex side of things, use deflateNewTask() instead
export function newTask(params: NewTask): Omit<Task, '_id' | '_creationTime'> {
  return {
    ...params,
    urgent: params.urgent ?? undefined,
    projectId: params.projectId ?? null,
    instanceOfProject: params.instanceOfProject ?? null,
    displayOrder: params.displayOrder ?? null,
    special: params.special ?? null,
  };
}

export type TaskUpdate = Omit<Partial<Task>, 'ownerId'> & Pick<Task, '_id'>;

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
