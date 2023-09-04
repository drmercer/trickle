import { Project, ProjectId } from "../../types/project";
import { isDoableAt, isPlanned, PlannedTask, Task, TaskId, TasksStore } from "../../types/task";

export function headTaskAncestry(
  byId: (tid: TaskId) => Task,
  byProject: (project: ProjectId | null) => Task[],
  now: number,
): Task[] {
  const isDoable = isDoableAt(now);
  function getFirstDescendants(tid: TaskId | null, seen: Task[] = []): Task[] {
    const task = tid && byId(tid);
    const project = task?.instanceOfProject;
    if (task && !project) {
      // if instanceOfProject is null, there are no kids
      return [];
    }
    const firstDescendant = byProject(project || null).find(x => isPlanned(x) && isDoable(x));
    // check if we've already seen this, to avoid circular deps (TODO make circular tasks impossible)
    if (!firstDescendant || seen.includes(firstDescendant)) {
      return []
    } else {
      const rest = getFirstDescendants(firstDescendant._id, [...seen, firstDescendant]);
      // practically equivalent to [firstDescendant, ...rest]
      rest.unshift(firstDescendant);
      return rest;
    }
  }
  return getFirstDescendants(null);
}

export function headTaskAncestryForStore(
  store: TasksStore,
  now: number,
) {
  const { byId, byProject } = store;
  const ancestry = headTaskAncestry(
    tid => byId.get(tid)!,
    p => byProject.get(p) ?? [],
    now,
  );
  const headTask = ancestry.at(-1);

  return {
    headTask,
    ancestry,
  }
}

/**
 * Returns the given task followed by its parent, then grandparent, etc.
 */
export function* ancestry(allPlanned: PlannedTask[], taskId: TaskId): Generator<Task, undefined, void> {
  let curr = allPlanned.find(t => t._id === taskId) ?? null;
  while (curr !== null) {
    yield curr;
    const projectId = curr.projectId;
    curr = (projectId && allPlanned.find(t => t.instanceOfProject == projectId)) ?? null;
  }
  return;
}

export function* projectAncestry(projects: Project[], projectId: ProjectId): Generator<Project, undefined, void> {
  let curr = projects.find(p => p.id === projectId) ?? null;
  while (curr !== null) {
    yield curr;
    const projectId = curr.parentProjectId;
    curr = (projectId && projects.find(p => p.id == projectId)) ?? null;
  }
  return;
}
