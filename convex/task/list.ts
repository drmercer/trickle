import { sortByDisplayOrder, Task } from "../../src/types/task";
import { withAuth } from "../util/auth";
import { query } from "../_generated/server";
import { withNiceId } from "../../src/utils/convex";

export default query(withAuth(async ({ db, user, grant }): Promise<Task[]> => {
  const ownerId = grant?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const tasks = (await db.query("tasks").collect()).map(withNiceId) as Task[];
  return tasks
    .filter(t => t.ownerId.equals(ownerId))
    .sort(sortByDisplayOrder);
}));
