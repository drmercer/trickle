import { Grant, GrantId } from './../../src/types/grant';
import { mutation } from "../_generated/server";
import { getAuthUser } from '../util/auth';

export interface RevokeGrantParams {
  id: GrantId
}

export default mutation(async ({ db, auth }, { id }: RevokeGrantParams) => {
  const user = await getAuthUser({ db, auth });
  const g: Grant = await db.get(id);
  if (!g || !g.ownerId.equals(user._id)) {
    return;
  } else {
    return db.delete(id);
  }
});
