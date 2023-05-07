import { useState } from "react";
import { HasIdAndDisplayOrder, getDisplayOrderForMovingToIdx } from "../fn/task/plan";
import { NewTask, PlannedTask, TaskId, TaskUpdate } from "../types/task";
import { NewTaskPlaceholder, NewTaskPlaceholderId, insertPlaceholder, isPlaceholder, nextPlaceholderDisplayOrder } from "../fn/task/newtaskplaceholder";
import { partition } from "../fn/generic/array";

export interface UseNewTaskPlaceholderParams {
  showPlaceholder: boolean
  tasks: PlannedTask[]
  updateTasks: (updates: TaskUpdate[]) => Promise<unknown>
  addTask: (params: NewTask) => Promise<unknown>
}

export interface NewTaskPlaceholderData {
  tasksAndPlaceholder: (PlannedTask | NewTaskPlaceholder)[]
  placeholderDisplayOrder: number
  updateTasksAndPlaceholder: (updates: readonly HasIdAndDisplayOrder<TaskId | NewTaskPlaceholderId>[]) => Promise<unknown>
  addTaskAtPlaceholder: (t: Omit<NewTask, 'displayOrder'>) => Promise<unknown>
}

export function useNewTaskPlaceholder({ showPlaceholder, tasks, updateTasks, addTask }: UseNewTaskPlaceholderParams): NewTaskPlaceholderData {

  const [newTaskDisplayOrder, setNewTaskDisplayOrder] = useState<number>(() => getDisplayOrderForMovingToIdx(tasks, tasks.length));
  const tasksWithPlaceholder = showPlaceholder
    ? insertPlaceholder(tasks, newTaskDisplayOrder)
    : tasks;

  async function updateTasksAndPlaceholder(updates: readonly HasIdAndDisplayOrder<TaskId | NewTaskPlaceholderId>[]): Promise<unknown> {
    const [placeholderUpdates, taskUpdates] = partition<NewTaskPlaceholder, HasIdAndDisplayOrder<TaskId>>(updates, isPlaceholder);
    placeholderUpdates.forEach(update => {
      setNewTaskDisplayOrder(update.displayOrder);
    });
    return updateTasks(taskUpdates);
  }

  async function addTaskAtPlaceholder(t: Omit<NewTask, 'displayOrder'>) {
    setNewTaskDisplayOrder(ntdo => nextPlaceholderDisplayOrder(tasks, ntdo));
    await addTask({
      ...t,
      displayOrder: newTaskDisplayOrder,
    });
  }

  return {
    tasksAndPlaceholder: tasksWithPlaceholder,
    placeholderDisplayOrder: newTaskDisplayOrder,
    updateTasksAndPlaceholder,
    addTaskAtPlaceholder,
  }
}
