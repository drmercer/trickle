import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { getAuthOwnerIdOrThrow } from '../util/auth';
import { niceIdFromConvexId } from '../../src/utils/convex';
import type { NewTask } from '../../src/types/task';
import { deflateNewTask } from '../util/convextask';

export const addTask = mutation({
  args: {
    t: v.any(),
    apiKey: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    if (!args.t) {
      throw new Error('No NewTask provided');
    }
    const newTask: NewTask = args.t;
    const ownerId = await getAuthOwnerIdOrThrow(ctx, args);
    const message = {
      ...deflateNewTask(newTask),
      ownerId,
    };
    const newId = await ctx.db.insert('tasks', message);
    // Write to the history log
    await ctx.db.insert('activities', {
      type: 'task_added',
      timestamp: Date.now(),
      ownerId,
      taskId: newId,
    });
    return niceIdFromConvexId(newId);
  },
});
