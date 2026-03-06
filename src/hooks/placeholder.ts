import { useState } from 'react';
import {
  type HasIdAndDisplayOrder,
  getDisplayOrderForMovingToIdx,
} from '../fn/task/plan';
import type { NewTask, PlannedTask, TaskId, TaskUpdate } from '../types/task';
import {
  type NewTaskPlaceholder,
  NewTaskPlaceholderId,
  insertPlaceholder,
  isPlaceholder,
  nextPlaceholderDisplayOrder,
} from '../fn/task/newtaskplaceholder';
import { partition } from '../fn/generic/array';
import type { ProjectId } from '../types/project';
import { useActiveTasks } from '../db/hooks/taskstore';
import { useShowAlert } from '../components/providers/AlertsProvider';

export interface UseNewTaskPlaceholderParams {
  showPlaceholder: boolean;
  projectId: ProjectId | null;
  tasks: PlannedTask[]; // TODO remove this and just look it up via projectId?
  updateTasks: (updates: TaskUpdate[]) => Promise<unknown>;
  addTask: (params: NewTask) => Promise<unknown>;
}

export interface NewTaskPlaceholderData {
  tasksAndPlaceholder: (PlannedTask | NewTaskPlaceholder)[];
  updateTasksAndPlaceholder: (
    updates: HasIdAndDisplayOrder<TaskId | NewTaskPlaceholderId>[],
  ) => Promise<unknown>;
  addTaskAtPlaceholder: (
    t: Omit<NewTask, 'displayOrder' | 'projectId'>,
  ) => Promise<unknown>;
  moveTaskToPlaceholder: (tid: TaskId) => Promise<unknown>;
}

export function useNewTaskPlaceholder({
  showPlaceholder,
  tasks,
  updateTasks,
  addTask,
  projectId,
}: UseNewTaskPlaceholderParams): NewTaskPlaceholderData {
  const showAlert = useShowAlert();
  const activeTasks = useActiveTasks();
  const [newTaskDisplayOrder, setNewTaskDisplayOrder] = useState<number>(() => {
    const initialIndex = tasks.findIndex((t) => !activeTasks.has(t._id));
    return getDisplayOrderForMovingToIdx(tasks, initialIndex);
  });
  const tasksWithPlaceholder = showPlaceholder
    ? insertPlaceholder(tasks, newTaskDisplayOrder)
    : tasks;

  async function updateTasksAndPlaceholder(
    updates: HasIdAndDisplayOrder<TaskId | NewTaskPlaceholderId>[],
  ): Promise<unknown> {
    const [placeholderUpdates, taskUpdates] = partition<
      NewTaskPlaceholder,
      HasIdAndDisplayOrder<TaskId>
    >(updates, isPlaceholder);
    placeholderUpdates.forEach((update) => {
      setNewTaskDisplayOrder(update.displayOrder);
    });
    return updateTasks(taskUpdates);
  }

  async function addTaskAtPlaceholder(
    t: Omit<NewTask, 'displayOrder' | 'projectId'>,
  ) {
    try {
      setNewTaskDisplayOrder((ntdo) =>
        nextPlaceholderDisplayOrder(tasks, ntdo),
      );
      await addTask({
        ...t,
        projectId,
        displayOrder: newTaskDisplayOrder,
      });
      showAlert('Added activity', 'success');
    } catch (err) {
      // eslint-disable-next-line no-restricted-syntax
      showAlert(`Failed to add activity. (${(err as any)?.message})`, 'error');
      setNewTaskDisplayOrder(newTaskDisplayOrder);
      throw err;
    }
  }

  async function moveTaskToPlaceholder(tid: TaskId) {
    setNewTaskDisplayOrder((ntdo) => nextPlaceholderDisplayOrder(tasks, ntdo));
    await updateTasks([
      {
        _id: tid,
        displayOrder: newTaskDisplayOrder,
      },
    ]);
  }

  return {
    tasksAndPlaceholder: tasksWithPlaceholder,
    updateTasksAndPlaceholder,
    addTaskAtPlaceholder,
    moveTaskToPlaceholder,
  };
}
