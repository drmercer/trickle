import {
  applyUpdates,
  fillNewTask,
  isRealTaskId,
  type NewTask,
  type NewTaskWithTempId,
  newTempTaskId,
  type RealTaskId,
  sortByDisplayOrder,
  type Task,
  type TaskId,
  type TaskUpdate,
  type TempTaskId,
} from '../../types/task';
import { createContext, useCallback, useContext } from 'react';
import { transformQueryIfLoaded } from './utils';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import type { Project } from '../../types/project';
import type { TrickleAuthParams } from '../../../convex/util/auth';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { getMutationTriggeredUpdates } from '../../fn/task/doable';
import { useWithWaitForAuth } from './waitforauth';

// Temporarily maps real task IDs to the temp IDs used when they were being created.
// This is deliberately mutable, because it's okay. We never need to rerender because of an update to this map.
const TaskIdMapContext = createContext(new Map<RealTaskId, TempTaskId>());

export function useTaskList(): [Task[], Project[]] | null | undefined {
  return useQuery(api.task.list.default, {});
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
  const mutation = useMutation(api.task.update.default).withOptimisticUpdate(
    (
      localStore,
      args: { updates?: TaskUpdate[]; newTasks?: NewTaskWithTempId[] },
    ): void => {
      const { updates, newTasks } = args;
      if (newTasks) {
        for (const t of newTasks) {
          transformQueryIfLoaded(
            localStore,
            api.task.list.default,
            {},
            (data): [Task[], Project[]] => {
              if (!data) {
                return [[], []];
              }
              const [currentList, currentProjects] = data;
              const { tempId, ...rest } = t;
              const tasks = [
                ...currentList,
                {
                  _id: tempId,
                  _creationTime: Date.now(),
                  ...fillNewTask(rest),
                },
              ].sort(sortByDisplayOrder);
              return [tasks, currentProjects];
            },
          );
        }
      }
      if (updates && updates.length) {
        transformQueryIfLoaded(
          localStore,
          api.task.list.default,
          {},
          (data): [Task[], Project[]] => {
            if (!data) {
              return [[], []];
            }
            const [currentList, currentProjects] = data;
            return [applyUpdates(currentList, updates), currentProjects];
          },
        );
      }
    },
  );
  const open: Task[] | undefined = useTaskList()?.[0];

  return useWithWaitForAuth(
    useWithSavingState(
      useCallback(
        async (
          args: { updates?: TaskUpdate[]; newTasks?: NewTask[] },
          authParams?: TrickleAuthParams,
        ) => {
          const { updates, newTasks } = args;

          const newTasksWithTempIds =
            newTasks?.map((t) => ({
              ...fillNewTask(t),
              _id: newTempTaskId(),
              _creationTime: Date.now(),
            })) ?? [];

          const dueUpdates = getMutationTriggeredUpdates(
            open ?? [],
            updates ?? [],
            Date.now(),
            newTasksWithTempIds as Task[],
          );
          const fullUpdates = (updates ?? []).concat(dueUpdates.updates);

          const fullAdditions = newTasksWithTempIds
            .map((t) => {
              const { _id, ...rest } = t;
              const enhanced = dueUpdates.additions.find(
                (a) => a.tempId === _id,
              );
              return {
                ...rest,
                ...enhanced,
                tempId: _id as TempTaskId,
              } as NewTaskWithTempId;
            })
            .concat(
              dueUpdates.additions.filter(
                (a) => !newTasksWithTempIds.some((n) => n._id === a.tempId),
              ) as NewTaskWithTempId[],
            );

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
