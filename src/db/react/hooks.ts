import { Task } from '../../../convex/types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';

export function useTaskList(projectId: string) {
  return useQuery('listTasks', projectId);
}

export function useTaskAdd() {
  return useMutation('addTask').withOptimisticUpdate((localStore, projectId: string, text: string) => {
    const currentList = localStore.getQuery('listTasks', [projectId]);
    if (currentList) {
      const newList: Task[] = [
        ...currentList,
        {
          projectId,
          text,
        }
      ];
      localStore.setQuery('listTasks', [projectId], newList);
    }
  });
}
