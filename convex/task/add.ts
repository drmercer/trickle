import type { NewTask, Task } from '../../src/types/task';
import { mutation } from "../_generated/server";

export default mutation(({ db }, params: NewTask) => {
  const message: Omit<Task, '_id'> = {
    ...params,
    displayOrder: params.displayOrder ?? null,
  };
  db.insert("tasks", message);
});
