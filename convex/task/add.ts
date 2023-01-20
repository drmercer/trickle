import { newTask, NewTask, Task } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { mutation } from "../_generated/server";

export default mutation(withAuth(async ({ db, user, grant }, params: NewTask) => {
  const ownerId = grant?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const message: Omit<Task, '_id' | '_creationTime'> = {
    ownerId,
    // TODO set parentId based on grant, if applicable
    ...newTask(params),
  };
  await db.insert("tasks", message);
}));
