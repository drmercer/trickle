import { useState } from 'react';
import { useTaskAdd } from '../../db/hooks/task';
import { type NewTask } from '../../types/task';
import { useShowAlert } from '../providers/AlertsProvider';
import { useTaskStore } from '../../db/hooks/taskstore';
import { stripLink } from '../../fn/task/link';
import type { ProjectId } from '../../types/project';
import { NewTaskInput } from './NewTaskInput';
import { stringifyUserDateTime } from '../../utils/userdate';
import { Priority } from '../../types/priority';
import {
  getNextDisplayOrder,
  isPlanningTaskNeeded,
  priorityToDisplayOrder,
} from '../../fn/task/priority';

export interface AddTaskProps {
  onTaskAdded?: (saved: Promise<boolean>) => void;
}

export function AddTaskView({ onTaskAdded }: AddTaskProps) {
  const taskStore = useTaskStore();
  const [projectId, setProjectId] = useState<ProjectId | null>(null);
  const [priority, setPriority] = useState(Priority.Next);
  const showAlert = useShowAlert();

  const addTask = useTaskAdd();

  async function asyncAddTask(
    newTask: Omit<NewTask, 'displayOrder' | 'projectId'>,
  ): Promise<boolean> {
    const project = taskStore.projects.find((p) => p._id === projectId);
    const displayOrder = priorityToDisplayOrder(priority, projectId, taskStore);
    // Only add a planning task if there's not already one there
    const planningTaskNeeded =
      priority === Priority.PrioritizeNext &&
      isPlanningTaskNeeded(projectId, taskStore);
    try {
      await Promise.all([
        addTask({
          ...newTask,
          displayOrder,
          projectId,
        }),
        planningTaskNeeded &&
          addTask({
            text: 'Plan unprioritized tasks',
            displayOrder: getNextDisplayOrder(projectId, taskStore),
            projectId,
            special: {
              type: 'planning',
              project: projectId,
            },
          }),
      ]);
      const pText = project ? ` to "${stripLink(project.title)}"` : '';
      const uText = newTask.urgent
        ? ` at ${stringifyUserDateTime(newTask.urgent.at)}`
        : '';
      showAlert(`Added activity${pText}${uText}`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      // eslint-disable-next-line no-restricted-syntax
      showAlert(`Failed to add activity. (${(e as any)?.message})`, 'error');
      return false;
    }
  }

  async function addTaskFromInput(
    newTask: Omit<NewTask, 'displayOrder' | 'projectId'>,
  ): Promise<void> {
    const saved: Promise<boolean> = asyncAddTask(newTask);
    onTaskAdded?.(saved);
    await saved;
  }

  return (
    <div>
      <header>Add an activity</header>
      <NewTaskInput showSuggestions addTask={addTaskFromInput} />
      <div>
        <select
          defaultValue={projectId || ''}
          onChange={(e) =>
            setProjectId((e.currentTarget.value || null) as ProjectId | null)
          }
        >
          <option value="">My day</option>
          {taskStore.projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>
        <select
          defaultValue={priority}
          onChange={(e) => setPriority(e.currentTarget.value as Priority)}
        >
          <option value={Priority.Next}>Do next</option>
          <option value={Priority.PrioritizeNext}>Sort next</option>
          <option value={Priority.PrioritizeLater}>Sort later</option>
          <option value={Priority.Later}>Do later</option>
        </select>
        {/* // TODO fix this button (lift out NTI state into a hook and pass it in?)
      <Button onClick={}>
        Add
      </Button> */}
      </div>
    </div>
  );
}
