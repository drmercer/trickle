import { v } from 'convex/values';
import { mutation } from '../_generated/server';
import { getAuthOwnerIdOrThrow } from '../util/auth';

export const addDistraction = mutation({
  args: {
    description: v.string(),
    startTime: v.number(),
    endTime: v.number(),
    apiKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, args);
    const duration = args.endTime - args.startTime;
    await ctx.db.insert('activities', {
      type: 'distraction',
      timestamp: args.startTime,
      ownerId,
      description: args.description,
      duration,
    });
  },
});
