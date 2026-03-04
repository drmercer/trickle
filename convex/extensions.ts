// This file will group all extension-related Convex functions.

import { mutation } from './_generated/server';
import { v } from 'convex/values';
import { list } from './extensions/list';
import { getAuthOwnerIdOrThrow } from './util/auth';

export const add = mutation({
  args: {
    url: v.string(),
    deviceId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});

    const newExtensionId = await ctx.db.insert('extensions', {
      url: args.url,
      ownerId: ownerId,
      deviceId: args.deviceId,
    });

    return newExtensionId;
  },
});

// Re-export for completeness
export { list };
import { updateManifest } from './extensions/updateManifest';
import { updateRules } from './extensions/updateRules';
import { emitEvent } from './extensions/emitEvent';
export { updateManifest, updateRules, emitEvent };

export const remove = mutation({
  args: { id: v.id('extensions') },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});
    const existingExtension = await ctx.db.get(args.id);

    if (!existingExtension) {
      throw new Error('Extension not found');
    }

    if (existingExtension.ownerId !== ownerId) {
      throw new Error('You do not have permission to delete this extension');
    }

    await ctx.db.delete(args.id);
  },
});
