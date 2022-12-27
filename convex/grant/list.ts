import { Grant } from "../../src/types/grant";
import { withAuthUser } from "../util/auth";
import { query } from "../_generated/server";

export default query(withAuthUser(async ({ db, user }): Promise<Grant[]> => {
  const tasks = await db.query("grants").collect() as Grant[];
  return tasks
    .filter(t => t.ownerId.equals(user._id))
}));
