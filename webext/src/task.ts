import { CurrentTask, getValue } from './storage.js';

/**
 * Duplicate of the Task interface in the main codebase
 */
export interface Task {
  text: string;
  _id: string;
}

export async function getCurrentTask(): Promise<Task | undefined> {
  return (await getValue(CurrentTask)) as Task | undefined;
}
