import { sortByDisplayOrder, Task } from "../../src/types/task";
import { query } from "../_generated/server";

export default query(async ({ db }, projectId: string): Promise<Task[]> => {
  const tasks = await db.query("tasks").collect() as Task[];
  return tasks.filter(t => t.projectId === projectId).sort(sortByDisplayOrder);
});
