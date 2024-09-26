import {
  NewTask,
  TaskId,
  type Task,
  type TaskUpdate,
} from '../../src/types/task';
import { withAuth } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { MutationCtx, mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';
import { getOrCreateProjectForTask, getTaskById } from '../util/taskdbutils';

type P = {
  creations?: NewTask[];
  updates?: TaskUpdate[];
};

type R = {
  newIds: TaskId[];
};

export default mutation(
  withAuth<R, MutationCtx, P>(
    async ({ db, user, connection }, { creations = [], updates = [] }) => {
      const ownerId = connection?.ownerId ?? user?._id;
      if (!ownerId) {
        throw new ConvexError('Not authenticated');
      }

      // Note: any due updates should be computed before calling this mutation

      // adding new tasks
      const newIds = [];
      for (const { taskParent, ...task } of creations) {
        const project =
          taskParent &&
          (await getOrCreateProjectForTask(db, ownerId, taskParent));
        const newId = await db.insert('tasks', {
          ownerId,
          // TODO(someday) prevent arbitrary properties from being included here
          ...task,
          displayOrder: task.displayOrder ?? null,
          projectId: project?._id ?? task.projectId ?? null,
        });
        newIds.push(newId);
      }

      // updating existing tasks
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

      return { newIds };
    },
  ),
);
