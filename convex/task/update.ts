import { TaskId, type Task, type TaskUpdate } from '../../src/types/task';
import { niceIdFromConvexId, niceIdToConvexId } from '../../src/utils/convex';
import { withAuth } from '../util/auth';
import { deflateTask, inflateTask } from '../util/convextask';
import { MutationCtx, mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';
import { Doc } from '../_generated/dataModel';
import { deflateNewProject } from '../util/convexproject';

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

      async function getTaskByNiceId(taskId: TaskId): Promise<Doc<'tasks'>> {
        const tid = niceIdToConvexId('tasks', taskId);
        const t = await db.get(tid);
        if (!t || t.ownerId !== ownerId) {
          throw new ConvexError('Task not found ' + tid);
        }
        return t;
      }

      async function getOrCreateProjectForTask(
        taskId: TaskId,
      ): Promise<Doc<'projects'>> {
        const task = await getTaskByNiceId(taskId);
        if (task.instanceOfProject) {
          const p = await db.get(task.instanceOfProject);
          if (!p || p.ownerId !== ownerId) {
            throw new ConvexError(
              'Project not found: ' + task.instanceOfProject,
            );
          }
          return p;
        } else {
          const newProjectId = await db.insert('projects', {
            ownerId: task.ownerId,
            ...deflateNewProject({
              parentProjectId:
                (task.projectId && niceIdFromConvexId(task.projectId)) ?? null,
              title: task.text,
            }),
            archived: false,
          });
          await db.patch(task._id, { instanceOfProject: newProjectId });
          const p = await db.get(newProjectId);
          if (!p) {
            throw new ConvexError(
              `Unexpected: can't find new project ${newProjectId}`,
            );
          }
          return p;
        }
      }

      for (const { _id, taskParent, ...update } of updates) {
        const t = await getTaskByNiceId(_id);
        const project =
          taskParent && (await getOrCreateProjectForTask(taskParent));
        const orig: Task = inflateTask(t);
        const updated: Task = {
          ...orig,
          // TODO(someday) prevent arbitrary properties from being included here
          ...update,
          projectId: (project?._id && niceIdFromConvexId(project?._id)) ?? null,
        };
        await db.replace(t._id, deflateTask(updated, ownerId));
      }
    },
  ),
);
