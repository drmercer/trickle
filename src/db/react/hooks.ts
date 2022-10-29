import { Task } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';

export function useTaskList(projectId: string): Task[] | undefined {
  return useQuery('task/list', projectId);
}

export function useTaskAdd() {
  return useMutation('task/add').withOptimisticUpdate((localStore, projectId: string, text: string) => {
    const currentList = localStore.getQuery('task/list', [projectId]);
    if (currentList) {
      const newList: Task[] = [
        ...currentList,
        {
          projectId,
          text,
        }
      ];
      localStore.setQuery('task/list', [projectId], newList);
    }
  });
}
