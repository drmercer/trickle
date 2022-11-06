import { sortByDisplayOrder, Task } from "../../src/types/task";
import { query } from "../_generated/server";

export default query(async ({ db }, workspaceId: string): Promise<Task[]> => {
  const tasks = await db.query("tasks").collect() as Task[];
  return tasks.filter(t => t.workspaceId === workspaceId).sort(sortByDisplayOrder);
});
