import type { NewTask, Task } from '../../src/types/task';
import { getAuthUser } from '../util/auth';
import { mutation } from "../_generated/server";

export default mutation(async ({ db, auth }, params: NewTask) => {
  const user = await getAuthUser({ db, auth });
  const message: Omit<Task, '_id'> = {
    ownerId: user._id,
    ...params,
    displayOrder: params.displayOrder ?? null,
  };
  await db.insert("tasks", message);
});
