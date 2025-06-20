import type { Task, TaskUpdate } from '../../src/types/task';
import { niceIdToConvexId } from '../../src/utils/convex';
import { withAuth } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { type MutationCtx, mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';

type P = { updates?: TaskUpdate[] };

export default mutation(
  withAuth<void, MutationCtx, P>(
    async ({ db, user, connection }, { updates }) => {
      if (!updates) {
        throw new ConvexError('Invalid args');
      }
      const ownerId = connection?.ownerId ?? user?._id;
      if (!ownerId) {
        throw new ConvexError('Not authenticated');
      }

      // Note: any due updates should be computed before calling this mutation

      for (const { _id, ...update } of updates) {
        const tid = niceIdToConvexId('tasks', _id);
        const t = await db.get(tid);
        if (!t || t.ownerId !== ownerId) {
          throw new ConvexError('Task not found ' + tid);
        }
        const orig: Task = inflateTask(t);
        const updated: Task = {
          ...orig,
          // TODO(someday) prevent arbitrary properties from being included here
          ...update,
        };
        await db.replace(tid, deflateTask(updated, ownerId));

        // Write to the history log if the task was just completed
        if (!orig.complete && updated.complete) {
          await db.insert('activities', {
            type: 'task_completed',
            timestamp: Date.now(),
            ownerId,
            taskId: tid,
          });
        }
      }
    },
  ),
);
