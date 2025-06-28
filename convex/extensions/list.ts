import { query } from '../_generated/server';
import { getAuthOwnerIdOrThrow } from '../util/auth';

export const list = query({
  args: {},
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});

    return await ctx.db
      .query('extensions')
      .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
      .collect();
  },
});
