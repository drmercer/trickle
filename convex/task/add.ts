import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { getAuthOwnerIdOrThrow } from '../util/auth';
import { niceIdFromConvexId } from '../../src/utils/convex';
import { vNewTask } from './taskschema';

export const addTask = mutation({
  args: {
    t: vNewTask,
    apiKey: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    if (!args.t) {
      throw new Error('No NewTask provided');
    }
    const ownerId = await getAuthOwnerIdOrThrow(ctx, args);
    const message = {
      ...args.t,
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
