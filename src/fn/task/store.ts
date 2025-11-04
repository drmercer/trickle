import type { Project, ProjectId } from '../../types/project';
import {
  isPlanned,
  isUnplanned,
  isUrgent,
  type Task,
  type UnsafeTaskId,
  type TasksStore,
  type UrgentTask,
} from '../../types/task';
import { groupBy, partition, toMap } from '../generic/array';
import { sortByUrgentAt } from './urgent';

export function byIdMap(open: Task[]): ReadonlyMap<UnsafeTaskId, Task> {
  return toMap(open, (t) => t._id);
}

export function byIdFn(open: Task[]): (t: UnsafeTaskId) => Task {
  return idMapToFn(byIdMap(open));
}

export function byIdFnForStore(store: TasksStore): (t: UnsafeTaskId) => Task {
  return idMapToFn(store.byId);
}

function idMapToFn(
  map: ReadonlyMap<UnsafeTaskId, Task>,
): (t: UnsafeTaskId) => Task {
  return (tid) => {
    const t = map.get(tid);
    if (!t) {
      throw new Error(`Task with id '${tid}' does not exist!`);
    }
    return t;
  };
}

export function byProjectMap(
  open: Task[],
): ReadonlyMap<ProjectId | null, Task[]> {
  return groupBy(open, (t) => t.projectId ?? null);
}

export function byProjectFn(open: Task[]): (pid: ProjectId | null) => Task[] {
  const map = byProjectMap(open);
  return (pid) => map.get(pid) ?? [];
}

/**
 * TODO update TaskStore to use fns instead of maps
 */
export function tasksStore(allTasks: Task[], projects: Project[]): TasksStore {
  const open = allTasks.filter((t) => !t.complete);
  const byId = byIdMap(open);
  const byProject = byProjectMap(open);
  const byParentId = groupBy(open, (t) => t.parentId ?? undefined);
  const planned = open.filter(isPlanned);
  const unplanned = open.filter(isUnplanned);
  const scheduled = open.filter(isUrgent).sort(sortByUrgentAt);

  const [scheduledUnplannedUnsorted, unscheduledUnplanned] = partition<
    UrgentTask,
    Task
  >(unplanned, isUrgent);
  const scheduledUnplanned = scheduledUnplannedUnsorted.sort(sortByUrgentAt);

  return {
    open,
    planned,
    unplanned,
    scheduled,
    scheduledUnplanned,
    unscheduledUnplanned,
    byId,
    byProject,
    byParentId,
    // TODO use better lookups for projects
    projects,
  };
}
