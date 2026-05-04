import type { RecordFromFile } from './trckl';

export type ActivityEntry = RecordFromFile<'activities'>;

export type ActivityWithTask = ActivityEntry & {
  task: RecordFromFile<'tasks'>;
};
