import { Grant, NewGrant } from './../../src/types/grant';
import { mutation } from "../_generated/server";
import { withAuthUser } from '../util/auth';

export default mutation(withAuthUser(async ({ db, user }, params: NewGrant) => {
  const grant: Omit<Grant, '_id'> = {
    ownerId: user._id,
    ...params,
  }
  return db.insert("grants", grant);
}));
