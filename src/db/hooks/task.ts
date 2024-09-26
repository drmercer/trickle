import {
  applyUpdates,
  newTask,
  NewTask,
  newTempTaskId,
  sortByDisplayOrder,
  Task,
  TaskId,
  TaskUpdate,
} from '../../types/task';
import { createContext, useCallback, useContext, useRef } from 'react';
import { transformQueryIfLoaded } from './utils';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import { Project } from '../../types/project';
import { TrickleAuthParams } from '../../../convex/util/auth';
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
  const mutateTasks = useTaskMutates();
  return useCallback(
    (params, authParams) => mutateTasks({ creations: [params], ...authParams }),
    [mutateTasks],
  );
}

export function useTaskMutates(): (args: {
  creations?: NewTask[];
  updates?: TaskUpdate[];
}) => Promise<unknown> {
  const taskIdMap = useContext(TaskIdMapContext);
  const tempIdsQueue = useRef<TaskId[][]>([]);
  const mutation = useMutation(api.task.mutate.default).withOptimisticUpdate(
    (localStore, args?: { creations?: NewTask[]; updates?: TaskUpdate[] }) => {
      // TODO(maybe??) create optimistic projects for taskParent fields
      const newTasks = (args?.creations ?? []).map((t) => ({
        _id: newTempTaskId(),
        _creationTime: Date.now(),
        ...newTask(t),
      }));
      const updates = args?.updates ?? [];
      transformQueryIfLoaded(
        localStore,
        api.task.list.default,
        {},
        (data): [Task[], Project[]] => {
          if (!data) {
            return [[], []];
          }
          const [currentList, currentProjects] = data;
          return [
            applyUpdates(currentList, updates)
              .concat(newTasks)
              .sort(sortByDisplayOrder),
            currentProjects,
          ];
        },
      );
      // LEFT OFF HERE make it a queue (tempIdsQueue)
      if (tempIds.current) {
        console.warn('Overwriting existing tempIds!!', tempIds.current);
      }
      tempIds.current = newTasks.map((t) => t._id);
    },
  );
  const open: Task[] | undefined = useTaskList()?.[0];
  return useWithWaitForAuth(
    useWithSavingState(
      useCallback(
        async ({ creations = [], updates = [] }) => {
          const dueUpdates = getMutationTriggeredUpdates(
            open ?? [],
            updates,
            Date.now(),
          );
          const fullUpdates = updates.concat(dueUpdates);
          const resultPromise = mutation({
            creations,
            updates: fullUpdates,
          });
          const tempIdList = tempIds.current;
          tempIds.current = undefined;
          const { newIds } = await resultPromise;
          if (tempIdList?.length !== newIds.length) {
            console.warn('Missing temp IDs!!');
          } else {
            for (let i = 0; i < tempIdList.length; i++) {
              taskIdMap.set(newIds[i], tempIdList[i]);
            }
          }
        },
        [mutation, open, taskIdMap],
      ),
    ),
  );
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  const mutateTasks = useTaskMutates();
  return useCallback((updates) => mutateTasks({ updates }), [mutateTasks]);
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
