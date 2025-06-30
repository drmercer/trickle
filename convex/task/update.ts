import type { Task, TaskUpdate } from '../../src/types/task';
import { niceIdToConvexId } from '../../src/utils/convex';
import { withAuth } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { type MutationCtx, mutation } from '../_generated/server';
import { ConvexError, v } from 'convex/values';
import type { Id } from '../_generated/dataModel';

type P = {
  updates?: TaskUpdate[]; // TaskUpdate is 'any' in the args validation for now
  newHeadTask?: Id<'tasks'>;
};

export default mutation({
  args: {
    // TODO(someday) prevent arbitrary properties from being included in TaskUpdates
    updates: v.optional(v.array(v.any())),
    newHeadTask: v.optional(v.id('tasks')),
    apiKey: v.optional(v.string()),
  },
  handler: withAuth<void, MutationCtx, P>(
    async ({ db, user, connection }, { updates, newHeadTask }) => {
      if (!updates) {
        // nothing to do if there are no updates
        throw new ConvexError('Invalid args: updates missing');
      }
      const ownerId = connection?.ownerId ?? user?._id;
      if (!ownerId) {
        throw new ConvexError('Not authenticated');
      }

      if (updates) {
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
      }

      // Log the active task changed event if provided
      if (newHeadTask) {
        // Ensure the target task for the event exists and is owned by the user
        const targetTask = await db.get(newHeadTask);
        if (!targetTask || targetTask.ownerId !== ownerId) {
          console.error(
            `activeTaskChanged event references missing or unauthorized task ${newHeadTask}. Event not logged.`,
          );
        } else {
          await db.insert('activities', {
            type: 'activeTaskChanged',
            taskId: newHeadTask,
            timestamp: Date.now(),
            ownerId,
          });
        }
      }
    },
  ),
});
