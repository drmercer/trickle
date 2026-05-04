import { useCallback } from 'react';
import { useFileData } from '../../fs/TrcklProvider';
import type { Project } from '../../types/project';
import {
  type Task,
  sortByDisplayOrder,
  fillNewTask,
  type TaskUpdate,
  type NewTaskWithTempId,
  type TaskId,
  type RealTaskId,
  type TempTaskId,
} from '../../types/task';
import {
  addRecord,
  getRecords,
  patchRecord,
  type RecordPatch,
  newRecordId,
} from '../../types/trckl';

/**
 * The replacement for useQuery(api.task.list.default, {});
 */
export function useTaskList(): [Task[], Project[]] | null | undefined {
  const { data } = useFileData();
  const tasks = (getRecords(data, 'tasks') as unknown as Task[])
    .filter((t) => !t.complete)
    .sort(sortByDisplayOrder);
  const projects = (
    getRecords(data, 'projects') as unknown as Project[]
  ).filter((p) => !p.archived);
  return [tasks, projects];
}

/**
 * The replacement for useMutation(api.task.update.default).
 *
 * Since this operates on local data, optimistic updates aren't necessary.
 */
export function useTaskMutation() {
  const { updateData } = useFileData();

  return useCallback(
    async ({
      updates,
      newTasks,
      newHeadTaskId,
    }: {
      updates?: TaskUpdate[];
      newTasks?: NewTaskWithTempId[];
      newHeadTaskId?: TaskId;
    }) => {
      const newIds: { newId: RealTaskId; tempId: TempTaskId }[] = [];

      await updateData((data) => {
        let newData = data;
        if (newTasks) {
          for (const newTask of newTasks) {
            const { tempId, ...rest } = newTask;
            const id = newRecordId<'tasks'>();
            // TODO(someday) consolidate real and temp IDs now that we're not using Convex
            newIds.push({ newId: id as unknown as RealTaskId, tempId });

            newData = {
              ...newData,
              tasks: {
                ...newData.tasks,
                [id]: {
                  ...fillNewTask(rest),
                  _creationTime: Date.now(),
                },
              },
            };

            newData = addRecord(newData, 'activities', {
              type: 'task_added',
              timestamp: Date.now(),
              taskId: id,
            });
          }
        }

        if (updates) {
          for (const update of updates) {
            const orig = newData.tasks[update._id];
            newData = patchRecord(
              newData,
              'tasks',
              update as RecordPatch<'tasks'>,
            );
            const updated = newData.tasks[update._id];
            if (orig && !orig.complete && updated.complete) {
              newData = addRecord(newData, 'activities', {
                type: 'task_completed',
                timestamp: Date.now(),
                taskId: update._id as RealTaskId,
              });
            }
          }
        }

        if (newHeadTaskId) {
          const realNewHeadTaskId =
            newIds.find((n) => n.tempId === newHeadTaskId)?.newId ??
            (newHeadTaskId as RealTaskId);

          newData = addRecord(newData, 'activities', {
            type: 'new_head_task',
            timestamp: Date.now(),
            taskId: realNewHeadTaskId,
          });
        }
        return newData;
      });

      return newIds;
    },
    [updateData],
  );
}
