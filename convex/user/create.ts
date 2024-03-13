import type { User } from '../../src/types/user';
import { findUserForTokenId } from '../util/auth';
import { mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';

export default mutation(async ({ db, auth }): Promise<User> => {
  const identity = await auth.getUserIdentity();
  if (!identity) {
    throw new ConvexError('Not authenticated, cannot create user');
  }
  const existing = await findUserForTokenId(db, identity.tokenIdentifier);
  // check if a user already exists
  if (existing) {
    return existing;
  } else {
    const user: Omit<User, '_id'> = {
      tokenId: identity.tokenIdentifier,
    };
    const _id = await db.insert('users', user);
    return {
      ...user,
      _id,
    };
  }
});
