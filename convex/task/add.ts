import type { Task } from '../../src/types/task';
import { mutation } from "../_generated/server";

export default mutation(({ db }, workspaceId, text) => {
  const message: Omit<Task, '_id'> = {
    workspaceId,
    text,
    displayOrder: Date.now(),
  };
  db.insert("tasks", message);
});
