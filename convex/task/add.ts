import { NewTask, TaskId } from '../../src/types/task';
import { withAuth } from '../util/auth';
import { MutationCtx, mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';
import { getOrCreateProjectForTask } from '../util/taskdbutils';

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
    const { taskParent, ...task } = t;
    const project =
      taskParent && (await getOrCreateProjectForTask(db, ownerId, taskParent));
    const newId = await db.insert('tasks', {
      ownerId,
      // TODO(someday, maybe?) set projectId based on connection, if applicable
      ...task,
      displayOrder: task.displayOrder ?? null,
      projectId: project?._id ?? task.projectId ?? null,
    });
    return newId;
  }),
);
