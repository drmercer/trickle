// This file will group all extension-related Convex functions.

import { mutation, query } from './_generated/server';
import { v } from 'convex/values';
import { list } from './extensions/list';
import { getAuthOwnerIdOrThrow } from './util/auth';

export const add = mutation({
  args: {
    url: v.string(),
    // Assuming ownerId will be automatically populated by Convex context if using authentication
    // If not, it might need to be passed explicitly or handled differently.
  },
  handler: async (ctx, args) => {
    // Consider adding URL validation here if not handled by client/schema
    // For example, check for valid URL format.

    // Check for duplicates (optional, based on requirements)
    // This requires querying by URL, ensure 'url' field is indexed for performance if doing this.
    // const existing = await ctx.db.query('extensions').withIndex('by_url', q => q.eq('url', args.url)).unique();
    // if (existing) {
    //   // Or throw an error, or return the existing extension's ID
    //   console.warn(`Extension with URL "${args.url}" already exists.`);
    //   return existing._id; // Or some indicator that it was a duplicate
    // }

    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});

    const newExtensionId = await ctx.db.insert('extensions', {
      url: args.url,
      ownerId: ownerId,
      // name, icon, scope would be set here if they were part of the schema
      // For now, only URL and ownerId (from context) are strictly needed by Doc<'extensions'>
    });

    return newExtensionId;
  },
});

// Re-export the list query for completeness
export { list };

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
