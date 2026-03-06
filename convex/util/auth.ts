import type { User } from '../../src/types/user';
import type {
  DatabaseReader,
  MutationCtx,
  QueryCtx,
} from './../_generated/server';
import type { Doc } from '../_generated/dataModel';
import { ConvexError } from 'convex/values';

export async function maybeGetAuthUser({
  db,
  auth,
}: QueryCtx): Promise<User | undefined> {
  const identity = await auth.getUserIdentity();
  if (!identity) {
    return undefined;
  }
  const user = await findUserForTokenId(db, identity.tokenIdentifier);
  if (!user) {
    throw new ConvexError('Cannot find user data for identity');
  }
  return user;
}

export async function findUserForTokenId(
  db: DatabaseReader,
  tokenIdentifier: string,
): Promise<User | undefined> {
  const allUsers: User[] = await db.query('users').collect();
  const user = allUsers.find((u) => u.tokenId === tokenIdentifier);
  return user;
}

export async function findApiConnection(
  db: DatabaseReader,
  apiKey: string,
): Promise<Doc<'connections'> | undefined> {
  const conn = await db
    .query('connections')
    // eslint-disable-next-line no-restricted-syntax
    .withIndex('by_api_key', (q) => q.eq('typeDetails.apiKey', apiKey as any))
    .unique();
  return conn ?? undefined;
}

type Ctx = MutationCtx | QueryCtx;

export interface TrickleAuth {
  user?: User;
  connection?: Doc<'connections'>;
}

export interface TrickleAuthParams {
  apiKey?: string;
}

export type MaybeAuthParams = Partial<TrickleAuthParams>;

/**
 * Accepts connection or user auth
 */
export function withAuth<T, C extends Ctx, P extends Record<string, any> = {}>(
  f: (params: C & TrickleAuth, args: P) => Promise<T>,
): (ctx: C, args?: P & MaybeAuthParams) => Promise<T> {
  return async (ctx: C, args?: P & MaybeAuthParams) => {
    const apiKey = args?.apiKey;
    const connection = apiKey
      ? await findApiConnection(ctx.db, apiKey)
      : undefined;
    const user = apiKey ? undefined : await maybeGetAuthUser(ctx);
    // eslint-disable-next-line no-restricted-syntax
    return await f({ ...ctx, user, connection }, (args || {}) as any);
  };
}

export async function getAuthOwnerIdOrThrow(
  ctx: QueryCtx,
  args: TrickleAuthParams,
) {
  const { db } = ctx;
  const apiKey = args?.apiKey;
  const connection = apiKey ? await findApiConnection(db, apiKey) : undefined;
  const user = apiKey ? undefined : await maybeGetAuthUser(ctx);
  const ownerId = user?._id ?? connection?.ownerId ?? undefined;
  if (!ownerId) {
    throw new ConvexError('Not authenticated');
  }
  return ownerId;
}

/**
 * Accepts only user auth (no connection auth allowed)
 */
export function withAuthUser<
  T,
  C extends Ctx,
  P extends Record<string, any> = {},
>(
  f: (params: C & TrickleAuth & { user: User }, args: P) => Promise<T>,
): (ctx: C, args: P) => Promise<T> {
  const fn = withAuth<T, C, P>(async (ctx, args) => {
    const { user } = ctx;
    if (!user) {
      throw new ConvexError('Not authenticated - user required');
    }
    // eslint-disable-next-line no-restricted-syntax
    return await f({ ...ctx, user }, (args || {}) as any);
  });
  return (ctx, args) => fn(ctx, args);
}
