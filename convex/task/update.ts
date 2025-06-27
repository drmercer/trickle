import type { Task, TaskUpdate } from '../../src/types/task';
import { niceIdToConvexId } from '../../src/utils/convex';
import { withAuth } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { type MutationCtx, mutation } from '../_generated/server';
import { ConvexError, v } from 'convex/values';
import type { Id } from '../_generated/dataModel';

const historyEventValidator = v.optional(
  v.object({
    type: v.literal('activeTaskChanged'),
    taskId: v.id('tasks'),
  }),
);

type P = {
  updates?: TaskUpdate[]; // TaskUpdate is 'any' in the args validation for now
  historyEvent?: { type: 'activeTaskChanged'; taskId: Id<'tasks'> };
};

export default mutation({
  args: {
    updates: v.optional(v.array(v.any())), // Keeping original flexibility for TaskUpdate for now
    historyEvent: historyEventValidator,
    apiKey: v.optional(v.string()), // Add apiKey to satisfy client-side type generation for withAuth
  },
  handler: withAuth<void, MutationCtx, P>(
    // apiKey will be destructured from args by withAuth, but P (handler's args) doesn't include it
    async ({ db, user, connection }, { updates, historyEvent }) => {
      if (!updates && !historyEvent) {
        // If there's nothing to do, throw an error or return early.
        if (!updates) throw new ConvexError('Invalid args: updates missing');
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
      }

      // Log the active task changed event if provided
      if (historyEvent?.type === 'activeTaskChanged') {
        // Ensure the target task for the activeTaskChanged event exists and is owned by the user
        const targetTask = await db.get(historyEvent.taskId);
        if (!targetTask || targetTask.ownerId !== ownerId) {
          console.error(
            `activeTaskChanged event references missing or unauthorized task ${historyEvent.taskId}. Event not logged.`,
          );
        } else {
          await db.insert('activities', {
            type: 'activeTaskChanged',
            timestamp: Date.now(),
            ownerId,
            taskId: historyEvent.taskId, // This is the ID of the new active task
          });
        }
      }
    },
  ),
});
