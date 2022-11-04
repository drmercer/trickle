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

export function useTaskUpdate(): (updates: TaskUpdate[]) => Promise<unknown> {
  return useMutation('task/update').withOptimisticUpdate((localStore, updates: TaskUpdate[]) => {
    const projectIds = new Set(updates.map(t => t.projectId));
    for (const projectId of projectIds) {
      const currentList: Task[] | undefined = localStore.getQuery('task/list', [projectId]);
      const projectUpdates = updates.filter(t => t.projectId === projectId);
      if (currentList) {
        const newList: Task[] = currentList
          .map(t => {
            const update = projectUpdates.find(u => u._id === t._id);
            return !update ? t : {
              ...t,
              ...update,
            };
          })
          .sort(sortByDisplayOrder)
        localStore.setQuery('task/list', [projectId], newList);
      }
    }
  });
}
