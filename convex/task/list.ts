import { sortByDisplayOrder, Task } from "../../src/types/task";
import { withAuth } from "../util/auth";
import { inflateTask } from "../util/convextask";
import { query } from "../_generated/server";

export default query(withAuth(async ({ db, user, grant }): Promise<Task[]> => {
  const ownerId = grant?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const tasks: Task[] = (await db.query("tasks").collect()).map(inflateTask);
  return tasks
    .filter(t => t.ownerId.equals(ownerId))
    .sort(sortByDisplayOrder);
}));
