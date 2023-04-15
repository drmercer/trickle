import { Project } from "../../types/project";
import { isPlanned, isUnplanned, isUrgent, Task, TasksStore, UrgentTask } from "../../types/task";
import { groupBy, partition, toMap } from "../generic/array";
import { sortByUrgentAt } from "./urgent";

export function tasksStore(allTasks: Task[], projects: Project[]): TasksStore {
  const open = allTasks.filter(t => !t.complete);
  const byId = toMap(open, t => t._id);
  const byProject = groupBy(
    open,
    (t) => t.projectId ?? null,
  );
  const planned = open.filter(isPlanned);
  const unplanned = open.filter(isUnplanned);
  const scheduled = open.filter(isUrgent).sort(sortByUrgentAt);

  const [scheduledUnplannedUnsorted, unscheduledUnplanned] = partition<Task, UrgentTask>(unplanned, isUrgent);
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
    // TODO use better lookups for projects
    projects,
  };
}
