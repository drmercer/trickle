import type { RecordId as Id, JsonTableName as TableNames } from './trckl';

export type { Id };

export type TempId<T extends TableNames> = `${string}_${T}_temp`;

export function tempId<T extends TableNames>(t: T): TempId<T> {
  return `${Math.random().toString(36)}_${t}_temp` as TempId<T>;
}

export function isTempId<T extends TableNames>(
  t: T,
  id: Id<T> | string,
): id is TempId<T> {
  return id.endsWith(`_${t}_temp`);
}
