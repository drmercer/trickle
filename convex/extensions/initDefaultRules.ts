import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { getAuthOwnerIdOrThrow } from '../util/auth';

export const initDefaultRules = mutation({
  args: {
    id: v.id('extensions'),
  },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});
    const extension = await ctx.db.get(args.id);

    if (!extension || extension.ownerId !== ownerId) {
      throw new Error('Extension not found or access denied');
    }

    // Only initialize if no rules exist
    if (
      !extension.externalEventRules ||
      extension.externalEventRules.length === 0
    ) {
      await ctx.db.patch(args.id, {
        externalEventRules: [
          {
            regex: '.*',
            output: '\\0',
            projectId: null,
            priority: 'plater',
          },
        ],
      });
    }
  },
});
