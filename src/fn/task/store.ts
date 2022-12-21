import { isPlanned, isUnplanned, isUrgent, sid, Task, TasksStore } from "../../types/task";
import { groupBy, partition, toMap } from "../generic/array";

export function tasksStore(allTasks: Task[]): TasksStore {
  const open = allTasks.filter(t => !t.complete);
  const byId = toMap(open, sid);
  const byParent = groupBy(
    open,
    (t): string | null => t.parentId?.toString() ?? null,
  );
  const planned = open.filter(isPlanned);
  const unplanned = open.filter(isUnplanned);
  const [scheduledUnplanned, unscheduledUnplanned] = partition(unplanned, isUrgent);
  return {
    open,
    planned,
    unplanned,
    scheduledUnplanned,
    unscheduledUnplanned,
    byId,
    byParent,
  };
}
