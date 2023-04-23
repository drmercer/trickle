import { NewTask } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { deflateNewTask } from '../util/convextask';
import { Doc } from '../_generated/dataModel';
import { MutationCtx, mutation } from "../_generated/server";

type P = { t: NewTask }

export default mutation(withAuth<void, MutationCtx, P>(async ({ db, user, connection }, { t }) => {
  const ownerId = connection?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const message: Omit<Doc<'tasks'>, '_id' | '_creationTime'> = {
    ownerId,
    // TODO set projectId based on connection, if applicable
    ...deflateNewTask(t),
  };
  await db.insert("tasks", message);
}));
