import { NewTask } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { deflateNewTask } from '../util/convextask';
import { Document } from '../_generated/dataModel';
import { mutation } from "../_generated/server";

export default mutation(withAuth(async ({ db, user, grant }, params: NewTask) => {
  const ownerId = grant?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const message: Omit<Document<'tasks'>, '_id' | '_creationTime'> = {
    ownerId,
    // TODO set parentId based on grant, if applicable
    ...deflateNewTask(params),
  };
  await db.insert("tasks", message);
}));
