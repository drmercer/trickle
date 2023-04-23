import type { Task, TaskUpdate } from '../../src/types/task';
import { niceIdToConvexId } from '../../src/utils/convex';
import { withAuthUser } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { MutationCtx, mutation } from "../_generated/server";

type P = { updates: TaskUpdate[] };

export default mutation(withAuthUser<void, MutationCtx, P>(async ({ db, user }, { updates }) => {
  for (const { _id, ...update } of updates) {
    const tid = niceIdToConvexId('tasks', _id);
    const t = await db.get(tid);
    const ownerId = user._id;
    if (!t || !t.ownerId.equals(ownerId)) {
      throw new Error('Task not found ' + tid);
    }
    const orig: Task = inflateTask(t);
    const updated: Task = {
      ...orig,
      // TODO(someday) prevent arbitrary properties from being included here
      ...update,
    };
    await db.replace(tid, deflateTask(updated, ownerId));
  }
}));
