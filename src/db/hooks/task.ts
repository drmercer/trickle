import { applyUpdates, newTask, NewTask, randomTaskId, sortByDisplayOrder, Task, TaskUpdate } from '../../types/task';
import { useMutation, useQuery } from '../../../convex/_generated/react';
import { useCallback } from 'react';
import { transformQueryIfLoaded } from './utils';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import { Project } from '../../types/project';
import { TrickleAuthParams } from '../../../convex/util/auth';

export function useTaskList(): [Task[], Project[]] | undefined {
  return useQuery('task/list', {});
}

export function useTaskAdd(): (params: NewTask, authParams?: TrickleAuthParams) => Promise<unknown> {
  const f = useMutation('task/add').withOptimisticUpdate((localStore, args) => {
    const { t } = args;
    transformQueryIfLoaded(localStore, 'task/list', args, ([currentList, currentProjects]): [Task[], Project[]] => {
      const tasks = [
        ...currentList,
        {
          _id: randomTaskId(),
          _creationTime: Date.now(),
          ...newTask(
            t,
          ),
        },
      ].sort(sortByDisplayOrder);
      return [tasks, currentProjects];
    })
  });
  return useWithSavingState(
    useCallback((t: NewTask, authParams?: TrickleAuthParams) => {
      return f({ t, ...authParams })
    }, [f]),
  );
}

export function useTaskUpdates(): (updates: TaskUpdate[]) => Promise<unknown> {
  const mutation = useMutation('task/update').withOptimisticUpdate((localStore, args) => {
    if (args.updates.length) {
      transformQueryIfLoaded(localStore, 'task/list', args, ([currentList, currentProjects]) => [
        applyUpdates(currentList, args.updates),
        currentProjects,
      ]);
    }
  });
  return useWithSavingState(
    useCallback((updates: TaskUpdate[]) => {
      return mutation({ updates });
    }, [mutation]),
  );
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
