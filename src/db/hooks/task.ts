import { applyUpdates, newTask, NewTask, newTempTaskId, sortByDisplayOrder, Task, TaskId, TaskUpdate } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { createContext, useCallback, useContext, useRef } from 'react';
import { transformQueryIfLoaded } from './utils';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import { Project } from '../../types/project';
import { TrickleAuthParams } from '../../../convex/util/auth';

// Temporarily maps real task IDs to the temp IDs used when they were being created.
// This is deliberately mutable, because it's okay. We never need to rerender because of an update to this map.
const TaskIdMapContext = createContext(new Map<TaskId, TaskId>());

export function useTaskList(): [Task[], Project[]] | undefined {
  return useQuery('task/list', {});
}

export function useStableKeyGetter(): (tid: TaskId) => string {
  const taskIdMap = useContext(TaskIdMapContext);
  return useCallback((tid) => {
    return `stablekey_${taskIdMap.get(tid) ?? tid}`
  }, [taskIdMap]);
}

export function useTaskAdd(): (params: NewTask, authParams?: TrickleAuthParams) => Promise<unknown> {
  const taskIdMap = useContext(TaskIdMapContext);
  const tempIds = useRef<TaskId[]>([]);
  const f = useMutation('task/add').withOptimisticUpdate((localStore, args) => {
    const tempId = newTempTaskId();
    tempIds.current.push(tempId);
    const { t } = args;
    transformQueryIfLoaded(localStore, 'task/list', {}, ([currentList, currentProjects]): [Task[], Project[]] => {
      const tasks = [
        ...currentList,
        {
          _id: tempId,
          _creationTime: Date.now(),
          ...newTask(
            t,
          ),
        },
      ].sort(sortByDisplayOrder);
      return [tasks, currentProjects];
    })
  });
  return useWithSavingState(
    useCallback(async (t: NewTask, authParams?: TrickleAuthParams) => {
      const realId = await f({ t, ...authParams });
      // track the
      const tempId = tempIds.current.shift();
      if (tempId && realId) {
        taskIdMap.set(realId, tempId);
      } else {
        console.warn('An ID is missing after adding a task', { realId, tempId });
      }
    }, [f, taskIdMap]),
  );
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  const mutation = useMutation('task/update').withOptimisticUpdate((localStore, args) => {
    if (args.updates.length) {
      transformQueryIfLoaded(localStore, 'task/list', {}, ([currentList, currentProjects]) => [
        applyUpdates(currentList, args.updates),
        currentProjects,
      ]);
    }
  });
  return useWithSavingState(
    useCallback((updates: TaskUpdate[]) => {
      return mutation({ updates });
    }, [mutation]),
  );
}

export function useTaskUpdate(): (update: TaskUpdate) => Promise<unknown> {
  const updateTasks = useTaskUpdates();
  return useCallback((update) => updateTasks([update]), [updateTasks]);
}

export function useTaskUpdateFor(task: Task | undefined | null): (update: Partial<Task>) => Promise<unknown> {
  const updateTask = useTaskUpdate();
  const taskId = task?._id;
  return useCallback(async (update) => taskId && updateTask({
    _id: taskId,
    ...update,
  }), [updateTask, taskId]);
}
