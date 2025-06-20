import { v } from 'convex/values';
import { query } from '../_generated/server';
import { getAuthOwnerIdOrThrow } from '../util/auth';
import { vActivityWithTask } from './historyschema';
import type { ActivityEntry } from '../../src/types/activityentry';
import type { Doc } from '../_generated/dataModel';

export const getRecentActivities = query({
  args: {
    apiKey: v.optional(v.string()),
  },
  returns: v.array(vActivityWithTask),
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, args);
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const activities: ActivityEntry[] = await ctx.db
      .query('activities')
      .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
      .filter((q) => q.gte(q.field('timestamp'), oneDayAgo))
      .order('desc')
      .collect();
    const results = Promise.all(
      activities.map(async (activity) => {
        const task = await ctx.db.get(activity.taskId);
        // Validate that the task exists and is owned by owner
        if (!task || task.ownerId !== ownerId) {
          console.error(
            `Activity ${activity._id} references missing or unauthorized task ${activity.taskId}`,
          );
          return null;
        } else {
          return {
            ...activity,
            task,
          };
        }
      }),
    );
    const activitiesWithTasks: (
      | null
      | (ActivityEntry & { task: Doc<'tasks'> })
    )[] = await results;
    return activitiesWithTasks.filter((item) => item !== null);
  },
});
