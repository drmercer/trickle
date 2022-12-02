import { AddByGrantResult } from './../../../convex/task/addByGrant';
import type { API as ConvexAPI } from '../../../convex/_generated/api';
import { applyUpdates, isPlanned, NewTask, PlannedTask, randomTaskId, sortByDisplayOrder, Task, TaskUpdate } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { OptimisticLocalStore } from 'convex/browser';
import { useCallback, useMemo } from 'react';
import { transformQueryIfLoaded } from './utils';
import { NewTaskByGrant } from '../../../convex/task/addByGrant';

export function useTaskList(workspaceId: string): Task[] | undefined {
  return useQuery('task/list', workspaceId);
}

export function useOpenTasks(workspaceId: string): Task[] | undefined {
  const tasks = useTaskList(workspaceId);
  return useMemo(() => tasks?.filter(t => !t.complete), [tasks]);
}

export function usePlannedTasks(workspaceId: string): PlannedTask[] | undefined {
  const tasks = useOpenTasks(workspaceId);
  return useMemo(() => tasks?.filter(isPlanned), [tasks]);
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

export function useTaskAddByGrant(): (params: NewTaskByGrant) => Promise<AddByGrantResult> {
  // when I have a "tasks created by grant" query, add optimistic update here
  return useMutation('task/addByGrant');
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  return useMutation('task/update').withOptimisticUpdate((localStore: OptimisticLocalStore<ConvexAPI>, updates: TaskUpdate[]) => {
    const workspaceIds = new Set(updates.map(t => t.workspaceId));
    for (const workspaceId of workspaceIds) {
      transformQueryIfLoaded(localStore, 'task/list', [workspaceId], currentList => applyUpdates(currentList, updates));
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
