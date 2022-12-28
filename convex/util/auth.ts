import { Grant, grantIdByKey } from '../../src/types/grant';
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

export async function findGrantByGrantKey(db: DatabaseReader, grantKey: string): Promise<Grant | undefined> {
  try {
    return await db.get(grantIdByKey(grantKey)) as Grant | undefined
  } catch (err) {
    if (String(err).includes('Unable to decode Id: grants|' + grantKey)) {
      // Invalid grant key
      (globalThis as any).console.warn('Invalid grant key!')
      return undefined;
    } else {
      throw err;
    }
  }
}

type Ctx = MutationCtx | QueryCtx;

export interface TrickleAuth {
  user?: User;
  grant?: Grant;
}

export interface TrickleAuthParams {
  grantKey?: string;
}

export function withAuth<T, C extends Ctx, P extends unknown[]>(
  f: (params: C & TrickleAuth, ...args: P) => Promise<T>,
): (ctx: C, authParams: TrickleAuthParams | null, ...args: P) => Promise<T> {
  return async (ctx: C, authParams, ...args) => {
    const grant = authParams?.grantKey ? await findGrantByGrantKey(ctx.db, authParams?.grantKey) : undefined;
    const user = authParams?.grantKey ? undefined : await maybeGetAuthUser(ctx);
    return await f({ ...ctx, user, grant }, ...args);
  };
}

export function withAuthUser<T, C extends Ctx, P extends unknown[]>(
  f: (params: C & TrickleAuth & { user: User }, ...args: P) => Promise<T>,
): (ctx: C, ...args: P) => Promise<T> {
  const fn = withAuth<T, C, P>(async (ctx, ...args) => {
    const { user } = ctx;
    if (!user) {
      throw new Error('Not authenticated - user required');
    }
    return await f({ ...ctx, user }, ...args);
  });
  return (ctx, ...args) => fn(ctx, {}, ...args);
}
