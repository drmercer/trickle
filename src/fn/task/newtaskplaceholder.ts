import type { PlannedTask } from '../../types/task';
import {
  type HasDisplayOrder,
  type HasIdAndDisplayOrder,
  InitialGap,
  sortItemsByDisplayOrder,
} from './plan';

export const NewTaskPlaceholderId = 'NewTaskPlaceholder';
export type NewTaskPlaceholderId = typeof NewTaskPlaceholderId;

export type NewTaskPlaceholder = HasIdAndDisplayOrder<NewTaskPlaceholderId>;

export function isPlaceholder(
  x: HasIdAndDisplayOrder<string>,
): x is NewTaskPlaceholder {
  return x._id === NewTaskPlaceholderId;
}

export function placeholder(
  placeholderDisplayOrder: number,
): NewTaskPlaceholder {
  return {
    _id: NewTaskPlaceholderId,
    displayOrder: placeholderDisplayOrder,
  };
}

export function insertPlaceholder(
  sortedTasks: PlannedTask[],
  placeholderDisplayOrder: number,
): (PlannedTask | NewTaskPlaceholder)[] {
  // This line is necessary because concat() isn't generic (can't return a differently-typed array)
  const retypedTasks: (PlannedTask | NewTaskPlaceholder)[] = sortedTasks;
  // TODO(someday) do a sorted insert instead, for efficiency
  return retypedTasks
    .concat([placeholder(placeholderDisplayOrder)])
    .sort(sortItemsByDisplayOrder);
}

export function nextPlaceholderDisplayOrder(
  sortedTasks: HasDisplayOrder[],
  currentPlaceholderDisplayOrder: number,
) {
  const nextTaskDisplayOrder = sortedTasks.find(
    (t) => t.displayOrder > currentPlaceholderDisplayOrder,
  )?.displayOrder;
  return (
    currentPlaceholderDisplayOrder +
    (nextTaskDisplayOrder != null
      ? (nextTaskDisplayOrder - currentPlaceholderDisplayOrder) / 2
      : InitialGap)
  );
}
