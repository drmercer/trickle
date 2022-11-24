import type { Grant, GrantId } from './../../src/types/grant';
import { query } from "../_generated/server";

export default query(async ({ db }, id: GrantId): Promise<Grant | undefined> => {
  return await db.get(id) as Grant | undefined;
});
