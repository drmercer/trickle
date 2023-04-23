import { Grant, NewGrant } from './../../src/types/grant';
import { MutationCtx, mutation } from "../_generated/server";
import { withAuthUser } from '../util/auth';
import { Id } from '../_generated/dataModel';

type P = { params: NewGrant }

// TODO figure out why I have to explicitly type this to get a MutationCtx
export default mutation(withAuthUser<Id<'grants'>, MutationCtx, P>(async ({ db, user }, { params }: P) => {
  const grant: Omit<Grant, '_id'> = {
    ownerId: user._id,
    ...params,
  }
  return db.insert("grants", grant);
}));
