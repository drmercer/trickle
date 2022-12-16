import { sortByDisplayOrder, Task } from "../../src/types/task";
import { getAuthUser } from "../util/auth";
import { query } from "../_generated/server";

export default query(async ({ db, auth }): Promise<Task[]> => {
  const user = await getAuthUser({ db, auth });
  const tasks = await db.query("tasks").collect() as Task[];
  return tasks
    .filter(t => t.ownerId.equals(user._id))
    .sort(sortByDisplayOrder);
});
