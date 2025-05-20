import { v } from 'convex/values';
import { query } from '../_generated/server';
import { getAuthOwnerIdOrThrow } from '../util/auth';
import { vActivityWithTask } from './historyschema';

export const getRecentActivities = query({
  args: {
    apiKey: v.optional(v.string()),
  },
  returns: v.array(vActivityWithTask),
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, args);
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const activities = await ctx.db
      .query('activities')
      .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
      .filter((q) => q.gte(q.field('timestamp'), oneDayAgo))
      .order('desc')
      .collect();
    const activitiesWithTasks = await Promise.all(
      activities.map(async (activity) => {
        const task = await ctx.db.get(activity.taskId);
        // LEFT OFF HERE - validate that the task exists and is owned by owner
        return {
          ...activity,
          task,
        };
      }),
    );
    return activitiesWithTasks;
  },
});
