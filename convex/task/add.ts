import type { NewTask, TaskId } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { deflateNewTask } from '../util/convextask';
import type { Doc, Id } from '../_generated/dataModel';
import { type MutationCtx, mutation } from '../_generated/server';
import { niceIdFromConvexId } from '../../src/utils/convex';
import { ConvexError } from 'convex/values';

type P = { t?: NewTask };

export default mutation(
  withAuth<TaskId, MutationCtx, P>(async ({ db, user, connection }, { t }) => {
    if (!t) {
      // TODO use schema validation to not need this
      throw new ConvexError('No NewTask provided');
    }
    const ownerId = connection?.ownerId ?? user?._id;
    if (!ownerId) {
      throw new ConvexError('Not authenticated');
    }
    const message: Omit<Doc<'tasks'>, '_id' | '_creationTime'> = {
      ownerId,
      // TODO set projectId based on connection, if applicable
      ...deflateNewTask(t),
    };
    const newId = await db.insert('tasks', message);
    return niceIdFromConvexId(newId);
  }),
);
