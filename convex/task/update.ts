import { type Task, type TaskUpdate } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { MutationCtx, mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';
import { getOrCreateProjectForTask, getTaskById } from '../util/taskdbutils';

type P = { updates?: TaskUpdate[] };

export default mutation(
  withAuth<void, MutationCtx, P>(
    async ({ db, user, connection }, { updates }) => {
      if (!updates) {
        throw new ConvexError('Invalid args');
      }
      const ownerId = connection?.ownerId ?? user?._id;
      if (!ownerId) {
        throw new ConvexError('Not authenticated');
      }

      // Note: any due updates should be computed before calling this mutation

      for (const { _id, taskParent, ...update } of updates) {
        const t = await getTaskById(db, ownerId, _id);
        const project =
          taskParent &&
          (await getOrCreateProjectForTask(db, ownerId, taskParent));
        const orig: Task = inflateTask(t);
        const updated: Task = {
          ...orig,
          // TODO(someday) prevent arbitrary properties from being included here
          ...update,
          projectId: project?._id ?? update.projectId ?? orig.projectId ?? null,
        };
        await db.replace(t._id, deflateTask(updated, ownerId));
      }
    },
  ),
);
