import type { Task, TaskUpdate } from '../../src/types/task';
import { niceIdToConvexId } from '../../src/utils/convex';
import { withAuthUser } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { mutation } from "../_generated/server";

export default mutation(withAuthUser(async ({ db, user }, updates: TaskUpdate[]) => {
  for (const { _id, ...update } of updates) {
    const tid = niceIdToConvexId('tasks', _id);
    const t = await db.get(tid);
    if (!t || !t.ownerId.equals(user._id)) {
      throw new Error('Task not found ' + tid);
    }
    const orig: Task = inflateTask(t);
    const updated: Task = {
      ...orig,
      // TODO(someday) prevent arbitrary properties from being included here
      ...update,
    };
    await db.replace(tid, deflateTask(updated));
  }
}));
