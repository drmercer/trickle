import { v } from 'convex/values';
import { query } from '../_generated/server';
import { getAuthOwnerIdOrThrow } from '../util/auth';
import type {
  ActivityEntry,
  ActivityWithTask,
} from '../../src/types/activityentry';

export const getRecentActivities = query({
  args: {
    apiKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, args);
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const activities: ActivityEntry[] = await ctx.db
      .query('activities')
      .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
      .filter((q) => q.gte(q.field('timestamp'), oneDayAgo))
      .order('asc')
      .collect();
    const activitiesWithTasks: (ActivityEntry | ActivityWithTask | null)[] = [];
    for (const activity of activities) {
      if (!activity.taskId) {
        activitiesWithTasks.push(activity);
        continue;
      }
      const task = await ctx.db.get(activity.taskId);
      if (!task || task.ownerId !== ownerId) {
        console.error(
          `Activity ${activity._id} references missing or unauthorized task ${activity.taskId}`,
        );
        activitiesWithTasks.push(null);
      } else {
        activitiesWithTasks.push({
          ...activity,
          task,
        });
      }
    }
    return activitiesWithTasks.filter(
      (item): item is ActivityEntry | ActivityWithTask => item !== null,
    );
  },
});
