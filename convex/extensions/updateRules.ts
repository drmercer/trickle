import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { getAuthOwnerIdOrThrow } from '../util/auth';
import { nullish } from '../util/v';

export const updateRules = mutation({
  args: {
    id: v.id('extensions'),
    rules: v.array(
      v.object({
        regex: v.string(),
        output: v.string(),
        projectId: nullish(v.id('projects')),
        priority: v.string(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});
    const extension = await ctx.db.get(args.id);

    if (!extension || extension.ownerId !== ownerId) {
      throw new Error('Extension not found or access denied');
    }

    await ctx.db.patch(args.id, {
      externalEventRules: args.rules,
    });
  },
});
