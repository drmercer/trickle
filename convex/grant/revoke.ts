import { Grant, GrantId } from './../../src/types/grant';
import { mutation } from "../_generated/server";
import { withAuthUser } from '../util/auth';

export interface RevokeGrantParams {
  id: GrantId
}

export default mutation(withAuthUser(async ({ db, user }, { id }: RevokeGrantParams) => {
  const g: Grant | null = await db.get(id);
  if (!g || !g.ownerId.equals(user._id)) {
    return;
  } else {
    return db.delete(id);
  }
}));
