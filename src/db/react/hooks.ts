import { sortByDisplayOrder, Task } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { Id } from '../../../convex/_generated/dataModel';
import type { TaskUpdate } from '../../../convex/task/update';

export function useTaskList(projectId: string): Task[] | undefined {
  return useQuery('task/list', projectId);
}

export function useTaskAdd(): (projectId: string, text: string) => Promise<unknown> {
  return useMutation('task/add').withOptimisticUpdate((localStore, projectId: string, text: string) => {
    const currentList = localStore.getQuery('task/list', [projectId]);
    if (currentList) {
      const newList: Task[] = [
        ...currentList,
        {
          _id: new Id('tasks', crypto.randomUUID()),
          projectId,
          text,
          displayOrder: Date.now(),
        }
      ];
      localStore.setQuery('task/list', [projectId], newList);
    }
  });
}

export function useTaskUpdate(): (update: TaskUpdate) => Promise<unknown> {
  return useMutation('task/update').withOptimisticUpdate((localStore, update: TaskUpdate) => {
    const currentList = localStore.getQuery('task/list', [update.projectId]);
    if (currentList) {
      const newList: Task[] = currentList
        .map(t => t._id !== update._id ? t : ({
          ...t,
          ...update,
        }))
        .sort(sortByDisplayOrder)
      localStore.setQuery('task/list', [update.projectId], newList);
    }
  });
}
