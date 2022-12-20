import { GroupedTasks } from './../../types/task';
import { Task, sid } from "../../types/task";
import { toMap, groupBy } from "../generic/array";

export function groupTasksByParent(all: Task[]): GroupedTasks {
  const tasksById = toMap(all, sid);
  const tasksByParent = groupBy(
    all,
    (t): string => t.parentId?.toString() ?? 'null',
  );
  return {
    all,
    root: tasksByParent.get('null') ?? [],
    byParent: Object.fromEntries(
      [...tasksByParent.entries()]
        .filter(([parentId]) => parentId !== 'null')
        .map(([parentId, children]) => [
          parentId,
          {
            parent: tasksById.get(parentId)!,
            children,
          },
        ]),
    ),
  }
}
