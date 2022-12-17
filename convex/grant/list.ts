import { Grant } from "../../src/types/grant";
import { getAuthUser } from "../util/auth";
import { query } from "../_generated/server";

export default query(async ({ db, auth }): Promise<Grant[]> => {
  const user = await getAuthUser({ db, auth });
  const tasks = await db.query("grants").collect() as Grant[];
  return tasks
    .filter(t => t.ownerId.equals(user._id))
});
