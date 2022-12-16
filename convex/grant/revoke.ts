import { GrantId } from './../../src/types/grant';
import { mutation } from "../_generated/server";

export interface RevokeGrantParams {
  id: GrantId
}

export default mutation(({ db }, { id }: RevokeGrantParams) => {
  if (id.tableName !== "grants") {
    throw new Error("Invalid grant ID");
  }
  return db.delete(id);
});
