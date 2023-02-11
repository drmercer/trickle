import { isPlanned, isUnplanned, isUrgent, sid, Task, TasksStore, UrgentTask } from "../../types/task";
import { groupBy, partition, toMap } from "../generic/array";
import { sortByUrgentAt } from "./urgent";

export function tasksStore(allTasks: Task[]): TasksStore {
  const open = allTasks.filter(t => !t.complete);
  const byId = toMap(open, sid);
  const byParent = groupBy(
    open,
    (t): string | null => t.parentId?.toString() ?? null,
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
    byParent,
  };
}
