import { sortByDisplayOrder, Task } from "../../src/types/task";
import { withAuth } from "../util/auth";
import { inflateTask } from "../util/convextask";
import { query } from "../_generated/server";

export default query(withAuth(async ({ db, user, grant }): Promise<Task[]> => {
  const ownerId = grant?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const documents = await db.query("tasks")
    .withIndex('by_owner', q =>
      // "complete" field is sorted like undefined, false, true
      q.eq('ownerId', ownerId).lt("complete", true)
    )
    .collect();
  const tasks: Task[] = documents.map(inflateTask);
  return tasks
    .filter(t => t.ownerId.equals(ownerId))
    .sort(sortByDisplayOrder)
}));
