import type { Task, TaskUpdate } from '../../src/types/task';
import { withAuthUser } from '../util/auth';
import { Id } from '../_generated/dataModel';
import { mutation } from "../_generated/server";

export default mutation(withAuthUser(async ({ db, user }, updates: TaskUpdate[]) => {
  for (const { _id, ...update } of updates) {
    const tid = new Id('tasks', _id);
    const t: Task | undefined = await db.get(tid);
    if (!t || !t.ownerId.equals(user._id)) {
      throw new Error('Task not found ' + tid);
    }
    await db.patch(tid, update);
  }
}));
