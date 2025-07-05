import {
  applyUpdates,
  fillNewTask,
  type NewTask,
  newTempTaskId,
  sortByDisplayOrder,
  type Task,
  type TaskId,
  type TaskUpdate,
} from '../../types/task';
import { createContext, useCallback, useContext, useRef } from 'react';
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
const TaskIdMapContext = createContext(new Map<TaskId, TaskId>());

export function useTaskList(): [Task[], Project[]] | null | undefined {
  return useQuery(api.task.list.default, {});
}

export function useStableKeyGetter(): (tid: TaskId) => string {
  const taskIdMap = useContext(TaskIdMapContext);
  return useCallback(
    (tid) => {
      return `stablekey_${taskIdMap.get(tid) ?? tid}`;
    },
    [taskIdMap],
  );
}

export function useTaskAdd(): (
  params: NewTask,
  authParams?: TrickleAuthParams,
) => Promise<unknown> {
  const taskIdMap = useContext(TaskIdMapContext);
  const tempIds = useRef<TaskId[]>([]);
  const f = useMutation(api.task.add.addTask).withOptimisticUpdate(
    (localStore, args: { t?: NewTask }) => {
      const tempId = newTempTaskId();
      tempIds.current.push(tempId);
      const { t } = args;
      if (!t) {
        throw new Error('NewTask not provided!');
      }
      transformQueryIfLoaded(
        localStore,
        api.task.list.default,
        {},
        (data): [Task[], Project[]] => {
          if (!data) {
            return [[], []];
          }
          const [currentList, currentProjects] = data;
          const tasks = [
            ...currentList,
            {
              _id: tempId,
              _creationTime: Date.now(),
              ...fillNewTask(t),
            },
          ].sort(sortByDisplayOrder);
          return [tasks, currentProjects];
        },
      );
    },
  );
  return useWithWaitForAuth(
    useWithSavingState(
      useCallback(
        async (t: NewTask, authParams?: TrickleAuthParams) => {
          const realId = await f({ t, ...authParams });
          // track the
          const tempId = tempIds.current.shift();
          if (tempId && realId) {
            taskIdMap.set(realId, tempId);
          } else {
            console.warn('An ID is missing after adding a task', {
              realId,
              tempId,
            });
          }
        },
        [f, taskIdMap],
      ),
    ),
  );
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  const mutation = useMutation(api.task.update.default).withOptimisticUpdate(
    (localStore, args?: { updates?: TaskUpdate[] }) => {
      const updates = args?.updates;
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
        (updates: TaskUpdate[]) => {
          const dueUpdates = getMutationTriggeredUpdates(
            open ?? [],
            updates,
            Date.now(),
          );
          const fullUpdates = updates.concat(dueUpdates);
          return mutation({ updates: fullUpdates });
        },
        [mutation, open],
      ),
    ),
  );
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
