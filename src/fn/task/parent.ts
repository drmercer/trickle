import type { Project, ProjectId } from '../../types/project';
import type { PlannedTask, Task, UnsafeTaskId } from '../../types/task';

/**
 * Returns the given task followed by its parent, then grandparent, etc.
 */
export function* ancestry(
  allPlanned: PlannedTask[],
  taskId: UnsafeTaskId,
): Generator<Task, undefined, void> {
  let curr = allPlanned.find((t) => t._id === taskId) ?? null;
  while (curr !== null) {
    yield curr;
    const projectId = curr.projectId;
    curr =
      (projectId && allPlanned.find((t) => t.instanceOfProject == projectId)) ??
      null;
  }
  return;
}

export function* projectAncestry(
  projects: Project[],
  projectId: ProjectId,
): Generator<Project, undefined, void> {
  let curr = projects.find((p) => p.id === projectId) ?? null;
  while (curr !== null) {
    yield curr;
    const projectId = curr.parentProjectId;
    curr = (projectId && projects.find((p) => p.id == projectId)) ?? null;
  }
  return;
}
