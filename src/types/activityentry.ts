import type { Doc } from '../../convex/_generated/dataModel';

export type ActivityEntry = Doc<'activities'>;

export type ActivityWithTask = ActivityEntry & { task: Doc<'tasks'> };
