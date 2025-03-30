import { createContext } from 'react';
import type { TasksStore } from '../types/task';

export const TaskStoreContext = createContext<TasksStore | undefined>(
  undefined,
);
