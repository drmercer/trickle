import { Task } from "./types/task";
import { query } from "./_generated/server";

export default query(async ({ db }): Promise<Task[]> => {
  return await db.query("tasks").collect() as Task[];
});
