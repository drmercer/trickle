import { v } from 'convex/values';
import { query } from '../_generated/server';
import { withAuthUser } from '../util/auth';

const paginationArgs = {
  cursor: v.union(v.string(), v.null()),
};

export const connections = query({
  args: paginationArgs,
  handler: withAuthUser(
    async ({ db, user }, args: { cursor: string | null }) => {
      return await db
        .query('connections')
        .withIndex('by_owner', (q) => q.eq('ownerId', user._id))
        .paginate({ cursor: args.cursor, numItems: 500 });
    },
  ),
});

export const projects = query({
  args: paginationArgs,
  handler: withAuthUser(
    async ({ db, user }, args: { cursor: string | null }) => {
      return await db
        .query('projects')
        .withIndex('by_owner', (q) => q.eq('ownerId', user._id))
        .paginate({ cursor: args.cursor, numItems: 500 });
    },
  ),
});

export const extensions = query({
  args: paginationArgs,
  handler: withAuthUser(
    async ({ db, user }, args: { cursor: string | null }) => {
      return await db
        .query('extensions')
        .withIndex('by_owner', (q) => q.eq('ownerId', user._id))
        .paginate({ cursor: args.cursor, numItems: 500 });
    },
  ),
});

export const tasks = query({
  args: paginationArgs,
  handler: withAuthUser(
    async ({ db, user }, args: { cursor: string | null }) => {
      return await db
        .query('tasks')
        .withIndex('by_owner', (q) => q.eq('ownerId', user._id))
        .paginate({ cursor: args.cursor, numItems: 500 });
    },
  ),
});

export const activities = query({
  args: paginationArgs,
  handler: withAuthUser(
    async ({ db, user }, args: { cursor: string | null }) => {
      return await db
        .query('activities')
        .withIndex('by_owner', (q) => q.eq('ownerId', user._id))
        .paginate({ cursor: args.cursor, numItems: 500 });
    },
  ),
});
