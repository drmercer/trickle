import { useState } from "react";
import { HasIdAndDisplayOrder, getDisplayOrderForMovingToIdx } from "../fn/task/plan";
import { NewTask, PlannedTask, TaskId, TaskUpdate } from "../types/task";
import { NewTaskPlaceholder, NewTaskPlaceholderId, insertPlaceholder, isPlaceholder, nextPlaceholderDisplayOrder } from "../fn/task/newtaskplaceholder";
import { partition } from "../fn/generic/array";
import { ProjectId } from "../types/project";
import { useActiveTasks } from "../db/hooks/taskstore";

export interface UseNewTaskPlaceholderParams {
  showPlaceholder: boolean
  projectId: ProjectId | null
  tasks: PlannedTask[] // TODO remove this and just look it up via projectId?
  updateTasks: (updates: TaskUpdate[]) => Promise<unknown>
  addTask: (params: NewTask) => Promise<unknown>
}

export interface NewTaskPlaceholderData {
  tasksAndPlaceholder: (PlannedTask | NewTaskPlaceholder)[]
  updateTasksAndPlaceholder: (updates: readonly HasIdAndDisplayOrder<TaskId | NewTaskPlaceholderId>[]) => Promise<unknown>
  addTaskAtPlaceholder: (t: Omit<NewTask, 'displayOrder' | 'projectId'>) => Promise<unknown>
  moveTaskToPlaceholder: (tid: TaskId) => Promise<unknown>
}

export function useNewTaskPlaceholder({ showPlaceholder, tasks, updateTasks, addTask, projectId }: UseNewTaskPlaceholderParams): NewTaskPlaceholderData {

  const activeTasks = useActiveTasks();
  const [newTaskDisplayOrder, setNewTaskDisplayOrder] = useState<number>(() => {
    const initialIndex = tasks.findIndex(t => !activeTasks.has(t._id));
    return getDisplayOrderForMovingToIdx(tasks, initialIndex);
  });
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

  async function addTaskAtPlaceholder(t: Omit<NewTask, 'displayOrder' | 'projectId'>) {
    setNewTaskDisplayOrder(ntdo => nextPlaceholderDisplayOrder(tasks, ntdo));
    await addTask({
      ...t,
      projectId,
      displayOrder: newTaskDisplayOrder,
    });
  }

  async function moveTaskToPlaceholder(tid: TaskId) {
    setNewTaskDisplayOrder(ntdo => nextPlaceholderDisplayOrder(tasks, ntdo));
    await updateTasks([{
      _id: tid,
      displayOrder: newTaskDisplayOrder,
    }])
  }

  return {
    tasksAndPlaceholder: tasksWithPlaceholder,
    updateTasksAndPlaceholder,
    addTaskAtPlaceholder,
    moveTaskToPlaceholder,
  }
}
