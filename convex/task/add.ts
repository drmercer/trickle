import type { NewTask, Task } from '../../src/types/task';
import { withAuthUser } from '../util/auth';
import { mutation } from "../_generated/server";

export default mutation(withAuthUser(async ({ db, user }, params: NewTask) => {
  const message: Omit<Task, '_id'> = {
    ownerId: user._id,
    ...params,
    displayOrder: params.displayOrder ?? null,
  };
  await db.insert("tasks", message);
}));
