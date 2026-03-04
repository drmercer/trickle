import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { getAuthOwnerIdOrThrow } from '../util/auth';

export const updateManifest = mutation({
  args: {
    id: v.id('extensions'),
    manifest: v.any(),
  },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});
    const extension = await ctx.db.get(args.id);

    if (!extension || extension.ownerId !== ownerId) {
      throw new Error('Extension not found or access denied');
    }

    const updates: any = { manifest: args.manifest };

    // Initialize default rules if externalEvents is present and no rules exist
    if (
      args.manifest.externalEvents &&
      (!extension.externalEventRules || extension.externalEventRules.length === 0)
    ) {
      updates.externalEventRules = [
        {
          regex: '.*',
          output: '\\0',
          projectId: null,
          priority: 'plater',
        },
      ];
    }

    await ctx.db.patch(args.id, updates);
  },
});
