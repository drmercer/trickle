import { AddByGrantResult } from './../../../convex/task/addByGrant';
import type { API as ConvexAPI } from '../../../convex/_generated/api';
import { applyUpdates, GroupedTasks, isPlanned, NewTask, PlannedTask, randomTaskId, sid, sortByDisplayOrder, Task, TaskUpdate } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { OptimisticLocalStore } from 'convex/browser';
import { useCallback, useMemo } from 'react';
import { transformQueryIfLoaded } from './utils';
import { NewTaskByGrant } from '../../../convex/task/addByGrant';
import { groupTasksByParent } from '../../fn/task/byparent';

export function useTaskList(): Task[] | undefined {
  return useQuery('task/list');
}

export function useOpenTasks(): Task[] | undefined {
  const tasks = useTaskList();
  return useMemo(() => tasks?.filter(t => !t.complete), [tasks]);
}

export function usePlannedTasks(): PlannedTask[] | undefined {
  const tasks = useOpenTasks();
  return useMemo(() => tasks?.filter(isPlanned), [tasks]);
}

export function useGroupedOpenTasks(): GroupedTasks | undefined {
  const tasks = useOpenTasks();
  if (!tasks) {
    return undefined;
  }
  return groupTasksByParent(tasks);
}

export function useTaskAdd(): (params: NewTask) => Promise<unknown> {
  return useMutation('task/add').withOptimisticUpdate((localStore, params: NewTask) => {
    transformQueryIfLoaded(localStore, 'task/list', [], (currentList): Task[] => {
      return [
        ...currentList,
        {
          _id: randomTaskId(),
          ownerId: currentList[0]?.ownerId!, // TODO clean this up someday - maybe don't even send ownerId to client? Or something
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
    transformQueryIfLoaded(localStore, 'task/list', [], currentList => applyUpdates(currentList, updates));
  });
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
