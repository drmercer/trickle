import { useMutation, useQuery } from '../../../convex/_generated/react';

export function useTaskList() {
  return useQuery('listTasks');
}

export function useTaskAdd() {
  return useMutation('addTask');
}
