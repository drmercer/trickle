import { ProjectId } from '../../types/project';
import { isPlanned, Task, TaskId, TasksStore } from '../../types/task';

/**
 * See doable.md
 */
export function canBeActive(t: Task) {
  if (!isPlanned(t)) {
    return false;
  } else if (!t.doable) {
    // means the task is not marked "doable after X"
    return true;
  } else if (t.doable.appliedAt && t.doable.at <= t.doable.appliedAt) {
    // means the active task has changed since this task became doable
    return true;
  } else if (t.urgent?.appliedAt && t.doable.at > t.urgent.appliedAt) {
    // means the active task is "not doable" but is urgent, so we override the non-doable state
    return true;
  } else {
    return false;
  }
}

export function activeTaskAncestry(
  byId: (tid: TaskId) => Task,
  byProject: (project: ProjectId | null) => Task[],
): Task[] {
  function getFirstDescendants(tid: TaskId | null, seen: Task[] = []): Task[] {
    const task = tid && byId(tid);
    const project = task?.instanceOfProject;
    if (task && !project) {
      // if instanceOfProject is null, there are no kids
      return [];
    }
    const firstDescendant = byProject(project || null).find(canBeActive);
    // check if we've already seen this, to avoid circular deps (TODO make circular tasks impossible)
    if (!firstDescendant || seen.includes(firstDescendant)) {
      return [];
    } else {
      const rest = getFirstDescendants(firstDescendant._id, [
        ...seen,
        firstDescendant,
      ]);
      // practically equivalent to [firstDescendant, ...rest]
      rest.unshift(firstDescendant);
      return rest;
    }
  }
  return getFirstDescendants(null);
}

export function activeTaskAncestryForStore(store: TasksStore) {
  const { byId, byProject } = store;
  const ancestry = activeTaskAncestry(
    (tid) => byId.get(tid)!,
    (p) => byProject.get(p) ?? [],
  );
  const headTask = ancestry[ancestry.length - 1];

  return {
    headTask,
    ancestry,
  };
}
