import type { Id, TableNames } from '../../convex/_generated/dataModel';

export type { Id };

export function tempId<T extends TableNames>(t: T): Id<T> {
  return `${Math.random().toString(36)}_${t}_temp` as Id<T>;
}

export function isTempId<T extends TableNames>(
  t: T,
  id: Id<T> | string,
): boolean {
  return id.endsWith(`_${t}_temp`);
}
