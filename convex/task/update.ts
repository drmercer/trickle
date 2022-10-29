import type { Task } from '../../src/types/task';
import { mutation } from "../_generated/server";

export type TaskUpdate = Partial<Task> & Pick<Task, '_id' | 'projectId'>;

export default mutation(async ({ db }, update: TaskUpdate) => {
  await db.patch(update._id, update);
});
