import { ReactNode } from 'react';
import { TaskStoreContext } from '../../context/taskstore';
import { useTaskList } from '../../db/hooks/task';
import { tasksStore } from '../../fn/task/store';
import { useAuthedUser } from '../../hooks/auth';
import { LoadingPage } from '../pages/LoadingPage';

export interface TaskStoreProviderProps {
  fallback?: ReactNode;
  children: ReactNode;
}

export function TaskStoreProvider({
  children,
  fallback = <LoadingPage why="Loading activity store" />,
}: TaskStoreProviderProps) {
  useAuthedUser(); // for better errors if I ever put a TaskStoreProvider in the wrong place
  const taskList = useTaskList();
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
