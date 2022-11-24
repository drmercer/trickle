import { GrantId } from './../../src/types/grant';
import { mutation } from "../_generated/server";

export interface RevokeGrantParams {
  id: GrantId
  // This is necessary for optmistic updates, and maybe authorization if I want people who have a grant ID to be unable to revoke it
  workspaceId: string
}

export default mutation(({ db }, { id }: RevokeGrantParams) => {
  if (id.tableName !== "grants") {
    throw new Error("Invalid grant ID");
  }
  return db.delete(id);
});
