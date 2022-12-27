import { Grant } from '../../src/types/grant';
import { User } from '../../src/types/user';
import { DatabaseReader, MutationCtx, QueryCtx } from './../_generated/server';

export async function maybeGetAuthUser({ db, auth }: QueryCtx): Promise<User | undefined> {
  const identity = await auth.getUserIdentity();
  if (!identity) {
    return undefined;
  }
  const user = await findUserForTokenId(db, identity.tokenIdentifier);
  if (!user) {
    throw new Error('Cannot find user data for identity');
  }
  return user;
}

export async function findUserForTokenId(db: DatabaseReader, tokenIdentifier: string): Promise<User | undefined> {
  const allUsers: User[] = await db.query('users').collect();
  const user = allUsers.find(u => u.tokenId === tokenIdentifier);
  return user;
}

type Ctx = MutationCtx | QueryCtx;

interface TrickleAuth {
  user?: User;
  grant?: Grant;
}

export function withAuth<T, C extends Ctx, P extends unknown[]>(
  f: (params: C & TrickleAuth, ...args: P) => Promise<T>,
): (ctx: C, ...args: P) => Promise<T> {
  return async (ctx: C, ...args: P) => {
    const user = await maybeGetAuthUser(ctx);
    // TODO support grants
    return await f({ ...ctx, user }, ...args);
  };
}

export function withAuthUser<T, C extends Ctx, P extends unknown[]>(
  f: (params: C & TrickleAuth & { user: User }, ...args: P) => Promise<T>,
): (ctx: C, ...args: P) => Promise<T> {
  return withAuth(async (ctx, ...args) => {
    const { user } = ctx;
    if (!user) {
      throw new Error('Not authenticated - user required');
    }
    return await f({ user, ...ctx }, ...args);
  });
}
