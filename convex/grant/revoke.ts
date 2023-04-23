import { Grant, GrantId } from './../../src/types/grant';
import { MutationCtx, mutation } from "../_generated/server";
import { withAuthUser } from '../util/auth';

export type RevokeGrantParams = {
  id: GrantId
}

export default mutation(withAuthUser<void, MutationCtx, RevokeGrantParams>(async ({ db, user }, { id }: RevokeGrantParams) => {
  const g: Grant | null = await db.get(id);
  if (!g || !g.ownerId.equals(user._id)) {
    return;
  } else {
    db.delete(id);
  }
}));
