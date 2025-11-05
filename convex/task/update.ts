import {
  fillNewTask,
  type TaskId,
  type NewTaskWithTempId,
  type TaskUpdate,
  isRealTaskId,
  type TempTaskId,
  type RealTaskId,
} from '../../src/types/task';
import { withAuth } from '../util/auth';
import { type MutationCtx, mutation } from '../_generated/server';
import { ConvexError } from 'convex/values';
import type { Doc } from '../_generated/dataModel';

type P = {
  updates?: TaskUpdate[];
  newTasks?: NewTaskWithTempId[];
  newHeadTaskId?: TaskId;
};

type R = { newId: RealTaskId; tempId: TempTaskId }[];

export default mutation(
  withAuth<R, MutationCtx, P>(
    async ({ db, user, connection }, { updates, newTasks, newHeadTaskId }) => {
      if (!updates && !newTasks) {
        throw new ConvexError('Invalid args');
      }
      const ownerId = connection?.ownerId ?? user?._id;
      if (!ownerId) {
        throw new ConvexError('Not authenticated');
      }

      const newIds: { newId: RealTaskId; tempId: TempTaskId }[] = [];
      if (newTasks) {
        for (const newTask of newTasks) {
          const { tempId, ...rest } = newTask;
          const message: Omit<Doc<'tasks'>, '_id' | '_creationTime'> = {
            ...fillNewTask(rest),
            ownerId,
          };
          const newId = await db.insert('tasks', message);
          newIds.push({ newId, tempId });
          // Write to the history log
          await db.insert('activities', {
            type: 'task_added',
            timestamp: Date.now(),
            ownerId,
            taskId: newId,
          });
        }
      }

      // Note: any "due automatic updates" should be computed client-side before calling this mutation
      if (updates) {
        for (const { _id, ...update } of updates) {
          if (!isRealTaskId(_id)) {
            throw new ConvexError('Cannot update a task with a temporary ID');
          }
          const orig = await db.get(_id);
          if (!orig || orig.ownerId !== ownerId) {
            throw new ConvexError('Task not found ' + _id);
          }
          const updated: Doc<'tasks'> = {
            ...orig,
            // TODO(someday) prevent arbitrary properties from being included here
            ...update,
          };
          await db.replace(_id, updated);

          // Write to the history log if the task was just completed
          if (!orig.complete && updated.complete) {
            await db.insert('activities', {
              type: 'task_completed',
              timestamp: Date.now(),
              ownerId,
              taskId: _id,
            });
          }
        }
      }
      if (newHeadTaskId) {
        // if newHeadTaskId was a tempId, map it to its real ID
        const realNewHeadTaskId: RealTaskId | undefined = isRealTaskId(
          newHeadTaskId,
        )
          ? newHeadTaskId
          : newIds.find(({ tempId }) => tempId == newHeadTaskId)?.newId;
        if (!newHeadTaskId) {
          throw new ConvexError(
            'failed to find real task ID for ' + newHeadTaskId,
          );
        }
        await db.insert('activities', {
          type: 'new_head_task',
          timestamp: Date.now(),
          ownerId,
          taskId: realNewHeadTaskId,
        });
      }
      return newIds;
    },
  ),
);
