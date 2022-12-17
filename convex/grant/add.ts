import { Grant, NewGrant } from './../../src/types/grant';
import { mutation } from "../_generated/server";
import { getAuthUser } from '../util/auth';

export default mutation(async ({ db, auth }, params: NewGrant) => {
  const user = await getAuthUser({ db, auth });
  const grant: Omit<Grant, '_id'> = {
    ownerId: user._id,
    ...params,
  }
  return db.insert("grants", grant);
});
