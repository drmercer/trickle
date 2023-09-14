import { type Task, type TaskUpdate } from '../../src/types/task';
import { niceIdToConvexId } from '../../src/utils/convex';
import { withAuth } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { MutationCtx, mutation } from '../_generated/server';
import { getUserTasks } from '../util/listtasks';
import { getMutationTriggeredUpdates } from '../../src/fn/task/doable';

type P = { updates?: TaskUpdate[] };

export default mutation(
  withAuth<void, MutationCtx, P>(
    async ({ db, user, connection }, { updates }) => {
      if (!updates) {
        throw new Error('Invalid args');
      }
      const ownerId = connection?.ownerId ?? user?._id;
      if (!ownerId) {
        throw new Error('Not authenticated');
      }

      // Apply any due updates
      const open = await getUserTasks(ownerId, db);
      const dueUpdates = getMutationTriggeredUpdates(open, updates, Date.now());

      for (const { _id, ...update } of [...updates, ...dueUpdates]) {
        const tid = niceIdToConvexId('tasks', _id);
        const t = await db.get(tid);
        if (!t || t.ownerId !== ownerId) {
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
    },
  ),
);
