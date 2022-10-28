import { Task } from './types/task';
import { mutation } from "./_generated/server";

export default mutation(({ db }, text) => {
  const message: Task = { text };
  db.insert("tasks", message);
});
