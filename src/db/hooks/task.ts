import { TrickleAuthParams } from './../../../convex/util/auth';
import type { API as ConvexAPI } from '../../../convex/_generated/api';
import { applyUpdates, newTask, NewTask, randomTaskId, sortByDisplayOrder, Task, TaskUpdate } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { OptimisticLocalStore } from 'convex/browser';
import { useCallback } from 'react';
import { transformQueryIfLoaded } from './utils';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import { Project } from '../../types/project';

export function useTaskList(): [Task[], Project[]] | undefined {
  return useQuery('task/list', null);
}

export function useTaskAdd(): (params: NewTask, authParams?: TrickleAuthParams) => Promise<unknown> {
  const f = useMutation('task/add').withOptimisticUpdate((localStore, authParams, params: NewTask) => {
    // TODO does this work??
    transformQueryIfLoaded(localStore, 'task/list', [authParams], ([currentList, currentProjects]): [Task[], Project[]] => {
      const tasks = [
        ...currentList,
        {
          _id: randomTaskId(),
          _creationTime: Date.now(),
          ...newTask(
            params,
          ),
        },
      ].sort(sortByDisplayOrder);
      return [tasks, currentProjects];
    })
  });
  return useWithSavingState(
    useCallback((params: NewTask, authParams?: TrickleAuthParams) => f(authParams ?? null, params), [f]),
  );
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  const mutation = useMutation('task/update').withOptimisticUpdate((localStore: OptimisticLocalStore<ConvexAPI>, updates: TaskUpdate[]) => {
    if (updates.length) {
      transformQueryIfLoaded(localStore, 'task/list', [null], ([currentList, currentProjects]) => [
        applyUpdates(currentList, updates),
        currentProjects,
      ]);
    }
  });
  return useWithSavingState(
    mutation,
  );
}

export function useTaskUpdate(): (update: TaskUpdate) => Promise<unknown> {
  const updateTasks = useTaskUpdates();
  return useCallback((update) => updateTasks([update]), [updateTasks]);
}

export function useTaskUpdateFor(task: Task): (update: Partial<Task>) => Promise<unknown> {
  const updateTask = useTaskUpdate();
  const taskId = task._id;
  return useCallback((update) => updateTask({
    _id: taskId,
    ...update,
  }), [updateTask, taskId]);
}
