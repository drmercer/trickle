import { createContext } from 'react';
import { TasksStore } from '../types/task';

export const TaskStoreContext = createContext<TasksStore | undefined>(
  undefined,
);
