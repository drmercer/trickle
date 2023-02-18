import { isPlanned, PlannedTask, Task, TaskId } from "./task";

export type CompactTasksByParent = {
  /** Note: '' is used for the parentId of tasks with no parent */
  [parentId: TaskId]: CompactTask[]
}

/** Excludes the parent ID because that's already contained in the key in CompactTasksByParent */
export type CompactTask = [
  _id: TaskId,
  text: string,
  // These use `0` instead of `null` for compactness
  displayOrder: number | 0,
  urgentAt: number | 0,
];

export function uncompactTask(c: CompactTask, parentId?: TaskId): Task {
  return {
    _id: c[0],
    _creationTime: 0, // total lie because we only use _creationTime for sorting, currently
    text: c[1],
    displayOrder: c[2] || null,
    urgentAt: c[3] || null,
    ownerId: null!, // TODO(someday) just remove ownerId from Task, we never need it outside the Convex functions
    parentId: parentId || null,
  }
}

export function compactTask(task: Task, displayOrderOverride?: number): CompactTask {
  // only apply displayOrderOverride if task actually has a displayOrder
  const displayOrder = task.displayOrder != null ? (displayOrderOverride ?? task.displayOrder) : null;
  // convert "integer or null" to just "number" for compactness
  const safeDisplayOrder = displayOrder === 0 ? 0.1 : displayOrder;
  return [
    task._id,
    task.text,
    safeDisplayOrder || 0,
    task.urgentAt || 0,
  ]
}

/**
 * Compacts a list of tasks sorted by displayOrder
 */
export function compactSortedTasks(tasks: Task[]): CompactTask[] {
  return tasks.map((t, i) => compactTask(t, i + 1));
}

export function compactTasksByParent(byParent: ReadonlyMap<TaskId | null, Task[]>): CompactTasksByParent {
  return Object.fromEntries<CompactTask[]>(
    [...byParent].map(([parentId, tasks]) => {
      return [
        parentId || '', // use "" instead of "null" for compactness
        compactSortedTasks(tasks),
      ];
    }),
  );
}
