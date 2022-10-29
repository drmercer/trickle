import { useMutation, useQuery } from '../../../convex/_generated/react';

export function useTaskList(projectId: string) {
  return useQuery('listTasks', projectId);
}

export function useTaskAdd() {
  return useMutation('addTask');
}
