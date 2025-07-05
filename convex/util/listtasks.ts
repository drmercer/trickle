import { type Task, sortByDisplayOrder } from '../../src/types/task';
import type { UserId } from '../../src/types/user';
import type { DatabaseReader } from '../_generated/server';

export async function getUserTasks(
  ownerId: UserId,
  db: DatabaseReader,
): Promise<Task[]> {
  const documents = await db
    .query('tasks')
    .withIndex('by_owner', (q) =>
      // "complete" field is sorted like undefined, false, true
      q.eq('ownerId', ownerId).lt('complete', true),
    )
    .collect();
  const tasks: Task[] = documents.sort(sortByDisplayOrder);
  return tasks;
}
