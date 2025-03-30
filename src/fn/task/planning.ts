import type { Project, ProjectId } from '../../types/project';
import type { Task } from '../../types/task';

export function defaultPlanningText(project: Project | undefined): string {
  return project ? `Plan '${project.title}' activities` : 'Plan my day';
}

export function getPlanningProjectId(
  headTask: Task,
): ProjectId | null | undefined {
  return headTask?.special?.type === 'planning'
    ? headTask.special.project
    : undefined;
}
