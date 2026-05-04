import {
  isRealTaskId,
  type NewTask,
  newTempTaskId,
  type RealTaskId,
  type Task,
  type TaskId,
  type TaskUpdate,
  type TempTaskId,
} from '../../types/task';
import { createContext, useCallback, useContext } from 'react';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import type { Project } from '../../types/project';
import type { TrickleAuthParams } from '../../../convex/util/auth';
import { getMutationTriggeredUpdates } from '../../fn/task/doable';
import { useWithWaitForAuth } from './waitforauth';
import * as fileHooks from '../file/task';

// Temporarily maps real task IDs to the temp IDs used when they were being created.
// This is deliberately mutable, because it's okay. We never need to rerender because of an update to this map.
const TaskIdMapContext = createContext(new Map<RealTaskId, TempTaskId>());

export function useTaskList(): [Task[], Project[]] | null | undefined {
  return fileHooks.useTaskList();
}

export function useStableKeyGetter(): (tid: TaskId) => string {
  const taskIdMap = useContext(TaskIdMapContext);
  return useCallback(
    (tid) => {
      return `stablekey_${(isRealTaskId(tid) && taskIdMap.get(tid)) || tid}`;
    },
    [taskIdMap],
  );
}

export function useTaskMutation(): (
  args: { updates?: TaskUpdate[]; newTasks?: NewTask[] },
  authParams?: TrickleAuthParams,
) => Promise<unknown> {
  const taskIdMap = useContext(TaskIdMapContext);
  const mutation = fileHooks.useTaskMutation();
  const open: Task[] | undefined = useTaskList()?.[0];

  return useWithWaitForAuth(
    useWithSavingState(
      useCallback(
        async (
          args: { updates?: TaskUpdate[]; newTasks?: NewTask[] },
          authParams?: TrickleAuthParams,
        ) => {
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
              tempId: newTempTaskId(),
            })) ?? []
          ).concat(dueUpdates.additions);

          const result = await mutation({
            updates: fullUpdates,
            newTasks: fullAdditions,
            newHeadTaskId: dueUpdates.newHeadTaskId,
            ...authParams,
          });

          // track the real IDs for the temp IDs that were used
          if (result) {
            for (const { newId, tempId } of result) {
              taskIdMap.set(newId, tempId);
            }
          }
        },
        [mutation, open, taskIdMap],
      ),
    ),
  );
}

export function useTaskAdd(): (
  params: NewTask,
  authParams?: TrickleAuthParams,
) => Promise<unknown> {
  const mutate = useTaskMutation();
  return useCallback(
    (t: NewTask, authParams?: TrickleAuthParams) =>
      mutate({ newTasks: [t] }, authParams),
    [mutate],
  );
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
