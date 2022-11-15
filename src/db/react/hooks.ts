import type { ConvexAPI, OptimisticLocalStore } from './../../../convex/_generated/react';
import { NewTask, randomTaskId, sortByDisplayOrder, Task, TaskUpdate } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { NamedQuery, QueryNames } from 'convex/browser';
import { useCallback } from 'react';

export function useTaskList(workspaceId: string): Task[] | undefined {
  return useQuery('task/list', workspaceId);
}

export function useTaskAdd(): (params: NewTask) => Promise<unknown> {
  return useMutation('task/add').withOptimisticUpdate((localStore, params: NewTask) => {
    transformQueryIfLoaded(localStore, 'task/list', [params.workspaceId], (currentList): Task[] => {
      return [
        ...currentList,
        {
          _id: randomTaskId(),
          ...params,
          displayOrder: params.displayOrder ?? null,
        },
      ].sort(sortByDisplayOrder);
    })
  });
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  return useMutation('task/update').withOptimisticUpdate((localStore: OptimisticLocalStore, updates: TaskUpdate[]) => {
    const workspaceIds = new Set(updates.map(t => t.workspaceId));
    for (const workspaceId of workspaceIds) {
      transformQueryIfLoaded(localStore, 'task/list', [workspaceId], currentList => {
        const workspaceUpdates = updates.filter(t => t.workspaceId === workspaceId);
        return currentList
          .map(t => {
            const update = workspaceUpdates.find(u => u._id === t._id);
            return !update ? t : {
              ...t,
              ...update,
            };
          })
          .sort(sortByDisplayOrder)
      });
    }
  });
}

export function useTaskUpdate(): (update: TaskUpdate) => Promise<unknown> {
  const updateTasks = useTaskUpdates();
  return useCallback((update) => updateTasks([update]), [updateTasks]);
}

export function useTaskUpdateFor(task: Task): (update: Partial<Task>) => Promise<unknown> {
  const updateTask = useTaskUpdate();
  const taskId = task._id;
  const taskWorkspace = task.workspaceId;
  return useCallback((update) => updateTask({
    _id: taskId,
    workspaceId: taskWorkspace,
    ...update,
  }), [updateTask, taskId, taskWorkspace]);
}

function transformQueryIfLoaded<Name extends QueryNames<ConvexAPI>>(
  store: OptimisticLocalStore,
  name: Name,
  args: Parameters<NamedQuery<ConvexAPI, Name>>,
  f: (val: ReturnType<NamedQuery<ConvexAPI, Name>>) => ReturnType<NamedQuery<ConvexAPI, Name>>,
) {
  const value = store.getQuery(name, args);
  if (value !== undefined) {
    store.setQuery(name, args, f(value));
  }
}
