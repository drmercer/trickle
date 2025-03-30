import type { ReactNode } from 'react';
import { TaskStoreContext } from '../../context/taskstore';
import { useTaskList } from '../../db/hooks/task';
import { tasksStore } from '../../fn/task/store';
import { LoadingPage } from '../pages/LoadingPage';
import { useCachedIfNullish } from '../../hooks/localstorage';

export interface TaskStoreProviderProps {
  fallback?: ReactNode;
  children: ReactNode;
}

const TaskListCacheKey = 'taskList';

export function TaskStoreProvider({
  children,
  fallback = <LoadingPage why="Loading activity store" />,
}: TaskStoreProviderProps) {
  const taskList = useCachedIfNullish(TaskListCacheKey, useTaskList());
  if (!taskList) {
    return <>{fallback}</>;
  } else {
    const [tasks, projects] = taskList;
    const store = tasksStore(tasks, projects);
    return (
      <TaskStoreContext.Provider value={store}>
        {children}
      </TaskStoreContext.Provider>
    );
  }
}
