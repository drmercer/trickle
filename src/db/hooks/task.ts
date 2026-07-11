import {
  type NewTask,
  newTaskId,
  type Task,
  type TaskId,
  type TaskUpdate,
} from '../../types/task';
import { useCallback } from 'react';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import type { Project } from '../../types/project';
import { getMutationTriggeredUpdates } from '../../fn/task/doable';
import * as fileHooks from '../file/task';

export function useTaskList(): [Task[], Project[]] | null | undefined {
  return fileHooks.useTaskList();
}

// TODO(someday) remove all usages of this, it's no longer needed now that there's no difference between temp IDs and real ones
export function useStableKeyGetter(): (tid: TaskId) => string {
  return useCallback((tid) => {
    return `stablekey_${tid}`;
  }, []);
}

export function useTaskMutation(): (args: {
  updates?: TaskUpdate[];
  newTasks?: NewTask[];
}) => Promise<unknown> {
  const mutation = fileHooks.useTaskMutation();
  const open: Task[] | undefined = useTaskList()?.[0];

  return useWithSavingState(
    useCallback(
      async (args: { updates?: TaskUpdate[]; newTasks?: NewTask[] }) => {
        const { updates, newTasks } = args;
        const dueUpdates = getMutationTriggeredUpdates(
          open ?? [],
          updates ?? [],
          Date.now(),
        );
        const fullUpdates = (updates ?? []).concat(dueUpdates.updates);

        const fullAdditions = (
          newTasks?.map((t) => ({
            ...t,
            tempId: newTaskId(),
          })) ?? []
        ).concat(dueUpdates.additions);

        await mutation({
          updates: fullUpdates,
          newTasks: fullAdditions,
          newHeadTaskId: dueUpdates.newHeadTaskId,
        });
      },
      [mutation, open],
    ),
  );
}

export function useTaskAdd(): (params: NewTask) => Promise<unknown> {
  const mutate = useTaskMutation();
  return useCallback((t: NewTask) => mutate({ newTasks: [t] }), [mutate]);
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  const mutate = useTaskMutation();
  return useCallback((updates) => mutate({ updates }), [mutate]);
}

export function useTaskUpdate(): (update: TaskUpdate) => Promise<unknown> {
  const updateTasks = useTaskUpdates();
  return useCallback((update) => updateTasks([update]), [updateTasks]);
}

export function useTaskUpdateFor(
  task: Task | undefined | null,
): (update: Partial<Task>) => Promise<unknown> {
  const updateTask = useTaskUpdate();
  const taskId = task?._id;
  return useCallback(
    async (update) =>
      taskId &&
      updateTask({
        _id: taskId,
        ...update,
      }),
    [updateTask, taskId],
  );
}
