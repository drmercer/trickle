import type { TaskUpdate } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { type MutationCtx, mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';
import type { Doc } from '../_generated/dataModel';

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
        const orig = await db.get(_id);
        if (!orig || orig.ownerId !== ownerId) {
          throw new ConvexError('Task not found ' + _id);
        }
        const updated: Doc<'tasks'> = {
          ...orig,
          // TODO(someday) prevent arbitrary properties from being included here
          ...update,
        };
        await db.replace(_id, updated);

        // Write to the history log if the task was just completed
        if (!orig.complete && updated.complete) {
          await db.insert('activities', {
            type: 'task_completed',
            timestamp: Date.now(),
            ownerId,
            taskId: _id,
          });
        }
      }
    },
  ),
);
