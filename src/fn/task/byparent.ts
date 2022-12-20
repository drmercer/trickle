import { Task, sid } from "../../types/task";
import { toMap, groupBy } from "../generic/array";

export function groupTasksByParent(tasks: Task[]) {
  const tasksById = toMap(tasks, sid);
  const tasksByParent = groupBy(
    tasks,
    (t): string => t.parentId?.toString() ?? 'null',
  );
  return {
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
