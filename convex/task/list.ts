import { sortByDisplayOrder, Task } from "../../src/types/task";
import { withAuthUser } from "../util/auth";
import { query } from "../_generated/server";

export default query(withAuthUser(async ({ db, user }): Promise<Task[]> => {
  const tasks = await db.query("tasks").collect() as Task[];
  return tasks
    .filter(t => t.ownerId.equals(user._id))
    .sort(sortByDisplayOrder);
}));
