import { Priority } from '../../types/priority';
import { isPlanned, type PlannedTask, type TasksStore } from '../../types/task';
import { getDisplayOrderForMovingToIdx } from './plan';
import type { ProjectId } from '../../types/project';
import { assertNever } from '../../utils/assert';
import { activeTaskAncestryForStore } from './active';

export function getNextIndex(store: TasksStore, projectId: ProjectId | null) {
  const { byProject } = store;
  const { ancestry } = activeTaskAncestryForStore(store);
  const activeProjects = new Set<ProjectId | null>([
    ...ancestry.map((t) => t.instanceOfProject ?? null),
    null, // root project is always active
  ]);
  const siblings: PlannedTask[] =
    byProject.get(projectId)?.filter(isPlanned) ?? [];
  // If that project is currently active, put the new task *after* the active task (don't interrupt the user)
  const index = activeProjects.has(projectId) ? 1 : 0;
  return { siblings, index };
}

export function getNextDisplayOrder(
  projectId: ProjectId | null,
  store: TasksStore,
): number {
  const { siblings, index } = getNextIndex(store, projectId);
  return getDisplayOrderForMovingToIdx(siblings, index);
}

export function priorityToDisplayOrder(
  p: Priority | string,
  projectId: ProjectId | null,
  store: TasksStore,
): number | null {
  switch (p) {
    case Priority.Next:
      return getNextDisplayOrder(projectId, store);
    case Priority.PrioritizeNext:
    case Priority.PrioritizeLater:
      return null;
    case Priority.Later:
      const siblings: PlannedTask[] =
        store.byProject.get(projectId)?.filter(isPlanned) ?? [];
      return getDisplayOrderForMovingToIdx(siblings, siblings.length);
    default:
      // Handle string values from rules
      if (p === 'next') return getNextDisplayOrder(projectId, store);
      if (p === 'later') {
        const siblings: PlannedTask[] =
          store.byProject.get(projectId)?.filter(isPlanned) ?? [];
        return getDisplayOrderForMovingToIdx(siblings, siblings.length);
      }
      return null;
  }
}

export function isPlanningTaskNeeded(
  projectId: ProjectId | null,
  store: TasksStore,
): boolean {
  const { siblings, index } = getNextIndex(store, projectId);
  const nextTask = siblings[index];
  return (
    nextTask?.special?.type !== 'planning' ||
    nextTask.special.project !== projectId
  );
}

export const DEFAULT_RULES = [
  {
    regex: '.*',
    output: '\\0',
    projectId: null,
    priority: 'plater',
  },
];
