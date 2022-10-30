import type { Task } from '../../src/types/task';
import { mutation } from "../_generated/server";

export type TaskUpdate = Partial<Task> & Pick<Task, '_id' | 'projectId'>;

export default mutation(async ({ db }, updates: TaskUpdate[]) => {
  for (const update of updates) {
    await db.patch(update._id, update);
  }
});
