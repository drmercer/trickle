import { ReactNode } from "react";
import { TaskStoreContext } from "../../context/taskstore";
import { useTaskList } from "../../db/hooks/task";
import { tasksStore } from "../../fn/task/store";
import { LoadingPage } from "../pages/LoadingPage";

export interface TaskStoreProviderProps {
  fallback?: ReactNode
  children: ReactNode
}

export function TaskStoreProvider({
  children,
  fallback = <LoadingPage />,
}: TaskStoreProviderProps) {
  const allTasks = useTaskList();
  if (!allTasks) {
    return <>
      {fallback}
    </>
  } else {
    const store = tasksStore(allTasks);
    return <TaskStoreContext.Provider value={store}>
      {children}
    </TaskStoreContext.Provider>
  }
}
