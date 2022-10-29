import type { Task } from '../../src/types/task';
import { mutation } from "../_generated/server";

export default mutation(({ db }, projectId, text) => {
  const message: Omit<Task, '_id'> = { projectId, text };
  db.insert("tasks", message);
});
