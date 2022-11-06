import type { ConvexAPI, OptimisticLocalStore } from './../../../convex/_generated/react';
import { sortByDisplayOrder, Task, TaskUpdate } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { Id } from '../../../convex/_generated/dataModel';
import { NamedQuery, QueryNames } from 'convex/browser';
import { useCallback } from 'react';

export function useTaskList(projectId: string): Task[] | undefined {
  return useQuery('task/list', projectId);
}

export function useTaskAdd(): (projectId: string, text: string) => Promise<unknown> {
  return useMutation('task/add').withOptimisticUpdate((localStore, projectId: string, text: string) => {
    transformQueryIfLoaded(localStore, 'task/list', [projectId], currentList => {
      return [
        ...currentList,
        {
          _id: new Id('tasks', crypto.randomUUID()),
          projectId,
          text,
          displayOrder: Date.now(),
        }
      ];
    })
  });
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  return useMutation('task/update').withOptimisticUpdate((localStore: OptimisticLocalStore, updates: TaskUpdate[]) => {
    const projectIds = new Set(updates.map(t => t.projectId));
    for (const projectId of projectIds) {
      transformQueryIfLoaded(localStore, 'task/list', [projectId], currentList => {
        const projectUpdates = updates.filter(t => t.projectId === projectId);
        return currentList
          .map(t => {
            const update = projectUpdates.find(u => u._id === t._id);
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
  const taskProject = task.projectId;
  return useCallback((update) => updateTask({
    _id: taskId,
    projectId: taskProject,
    ...update,
  }), [updateTask, taskId, taskProject]);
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
