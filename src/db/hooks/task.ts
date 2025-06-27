import {
  applyUpdates,
  newTask,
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
import type { Id } from '../../../convex/_generated/dataModel';

// Helper to find the first non-complete task in a list
// Assumes the list is already sorted by display order.
function getFirstNonCompleteTask(tasks: Task[]): Task | undefined {
  return tasks.find(task => !task.complete);
}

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
              ...newTask(t),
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
          const currentTasks = open ?? [];
          let historyEvent:
            | { type: 'activeTaskChanged'; taskId: Id<'tasks'> }
            | undefined = undefined;

          if (currentTasks.length > 0 || updates.some(u => u.text !== undefined && u.complete !== true)) {
            // Determine current head task
            // currentTasks is already sorted as it comes from useTaskList (optimistic updates maintain sort)
            const currentHeadTask = getFirstNonCompleteTask(currentTasks);

            // Predict task list after updates
            // applyUpdates returns a new sorted list
            const predictedTasks = applyUpdates(currentTasks, updates);
            const newHeadTask = getFirstNonCompleteTask(predictedTasks);

            if (currentHeadTask?._id !== newHeadTask?._id && newHeadTask) {
              // Head task has changed and there is a new head task
              historyEvent = {
                type: 'activeTaskChanged',
                // Cast NiceId (Task['_id']) to Convex Id type
                taskId: newHeadTask._id as unknown as Id<'tasks'>,
              };
            }
          }

          const dueUpdates = getMutationTriggeredUpdates(
            currentTasks, // Use currentTasks for calculating due updates
            updates,
            Date.now(),
          );
          const fullUpdates = updates.concat(dueUpdates);
          // The mutation will be updated in a later step to accept historyEvent
          return mutation({ updates: fullUpdates, historyEvent });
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
