import type { Project, ProjectId } from './project';
import type { Task, UnsafeTaskId } from './task';

export type CompactTasksByProject = {
  /** Note: '' is used for the projectId of tasks with no project */
  [projectId: ProjectId]: CompactTask[];
};

/** Excludes the project ID because that's already contained in the key in CompactTasksByProject */
export type CompactTask = [
  _id: UnsafeTaskId,
  text: string,
  // These use `0` instead of `null` for compactness
  displayOrder: number | 0,
  urgentAt: number | 0,
  instanceOfProject: ProjectId | undefined,
];

export function uncompactTask(c: CompactTask, projectId?: ProjectId): Task {
  return {
    _id: c[0],
    _creationTime: 0, // total lie because we only use _creationTime for sorting, currently
    text: c[1],
    displayOrder: c[2] || null,
    urgent: c[3]
      ? {
          at: c[3],
        }
      : undefined,
    instanceOfProject: c[4] || null,
    projectId: projectId || null,
    complete: undefined,
    special: null, // also a lie because Bangle doesn't need this info currently
  };
}

export function compactTask(
  task: Task,
  displayOrderOverride?: number,
): CompactTask {
  // only apply displayOrderOverride if task actually has a displayOrder
  const displayOrder =
    task.displayOrder != null
      ? (displayOrderOverride ?? task.displayOrder)
      : null;
  // convert "integer or null" to just "number" for compactness
  const safeDisplayOrder = displayOrder === 0 ? 0.1 : displayOrder;
  return [
    task._id,
    task.text,
    safeDisplayOrder || 0,
    task.urgent?.at || 0,
    task.instanceOfProject || undefined,
  ];
}

/**
 * Compacts a list of tasks sorted by displayOrder
 */
export function compactSortedTasks(tasks: Task[]): CompactTask[] {
  return tasks.map((t, i) => compactTask(t, i + 1));
}

export function compactTasksByProject(
  byProject: ReadonlyMap<ProjectId | null, Task[]>,
): CompactTasksByProject {
  return Object.fromEntries<CompactTask[]>(
    Array.from(byProject).map((entry) => {
      return [
        entry[0] || '', // use "" instead of "null" for compactness
        compactSortedTasks(entry[1]),
      ];
    }),
  );
}

export function uncompactTasksByProject(c: CompactTasksByProject): Task[] {
  const entries: [ProjectId, CompactTask[]][] = Object.entries(c);
  const tasks: Task[] = [];
  for (const entry of entries) {
    const uncompacted = entry[1].map((c) => uncompactTask(c, entry[0]));
    tasks.push.apply(tasks, uncompacted);
  }
  return tasks;
}

export type CompactProjectsByParent = {
  /** Note: '' is used for the parentProject of tasks with no project */
  [parentProject: ProjectId]: CompactProject[];
};

/** Excludes the parent project ID because that's already contained in the key in CompactProjectsByParent */
export type CompactProject = [id: ProjectId, title: string];

export function compactProjects(projects: Project[]): CompactProjectsByParent {
  const result: CompactProjectsByParent = {};
  for (const p of projects) {
    const key = p.parentProjectId || ('' as ProjectId);
    const deflated = compactProject(p);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(deflated);
  }
  return result;
}

export function compactProject(p: Project): CompactProject {
  return [p.id, p.title];
}

export function uncompactProjects(c: CompactProjectsByParent): Project[] {
  const entries: [ProjectId, CompactProject[]][] = Object.entries(c);
  const result: Project[] = [];
  for (const entry of entries) {
    const inflated = entry[1].map((p) => uncompactProject(p, entry[0] || null));
    result.push.apply(result, inflated);
  }
  return result;
}

export function uncompactProject(
  p: CompactProject,
  parent: ProjectId | null,
): Project {
  return {
    id: p[0],
    _creationTime: 0, // total lie because we probably don't need it
    title: p[1],
    parentProjectId: parent,
    archived: false, // assumption: don't need archived projects on bangle
  };
}
