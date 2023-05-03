import { PlannedTask } from "../../types/task";
import { HasIdAndDisplayOrder, sortItemsByDisplayOrder } from "./plan";


export const NewTaskPlaceholderId = 'NewTaskPlaceholder';
export type NewTaskPlaceholderId = typeof NewTaskPlaceholderId;

export type NewTaskPlaceholder = HasIdAndDisplayOrder<NewTaskPlaceholderId>;

export function isPlaceholder(x: HasIdAndDisplayOrder<string>): x is NewTaskPlaceholder {
  return x._id === NewTaskPlaceholderId;
}

export function placeholder(newTaskDisplayOrder: number): NewTaskPlaceholder {
  return {
    _id: NewTaskPlaceholderId,
    displayOrder: newTaskDisplayOrder
  }
}

export function insertPlaceholder(sortedTasks: PlannedTask[], newTaskDisplayOrder: number): (PlannedTask | NewTaskPlaceholder)[] {
  // This line is necessary because concat() isn't generic (can't return a differently-typed array)
  const retypedTasks: (PlannedTask | NewTaskPlaceholder)[] = sortedTasks;
  // TODO(someday) do a sorted insert instead, for efficiency
  return retypedTasks
    .concat([placeholder(newTaskDisplayOrder)])
    .sort(sortItemsByDisplayOrder);
}
