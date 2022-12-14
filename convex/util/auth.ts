import { User } from '../../src/types/user';
import { DatabaseReader, QueryCtx } from './../_generated/server';

export async function getAuthUser({ db, auth }: QueryCtx) {
  const identity = await auth.getUserIdentity();
  if (!identity) {
    throw new Error('Not authenticated');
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
