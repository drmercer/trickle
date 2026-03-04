import { useState } from 'react';
import { useTaskAdd } from '../../db/hooks/task';
import {
  isPlanned,
  type NewTask,
  type PlannedTask,
  type TasksStore,
} from '../../types/task';
import { getDisplayOrderForMovingToIdx } from '../../fn/task/plan';
import { useShowAlert } from '../providers/AlertsProvider';
import { useTaskStore } from '../../db/hooks/taskstore';
import { stripLink } from '../../fn/task/link';
import type { ProjectId } from '../../types/project';
import { assertNever } from '../../utils/assert';
import { activeTaskAncestryForStore } from '../../fn/task/active';
import { NewTaskInput } from './NewTaskInput';
import { stringifyUserDateTime } from '../../utils/userdate';

enum Priority {
  Next = 'next',
  PrioritizeNext = 'pnext',
  PrioritizeLater = 'plater',
  Later = 'later',
}

function getNextIndex(store: TasksStore, projectId: ProjectId | null) {
  const { byProject } = store;
  const { ancestry } = activeTaskAncestryForStore(store);
  const activeProjects = new Set<ProjectId | null>([
    ...ancestry.map((t) => t.instanceOfProject ?? null),
    null, // root project is always active
  ]);
  const siblings: PlannedTask[] =
    byProject.get(projectId)?.filter(isPlanned) ?? [];
  // If that project is currently active, put the new task *after* the active task (don't interrupt the user)
  const index = activeProjects.has(projectId) ? 1 : 0;
  return { siblings, index };
}

function getNextDisplayOrder(
  projectId: ProjectId | null,
  store: TasksStore,
): number {
  const { siblings, index } = getNextIndex(store, projectId);
  return getDisplayOrderForMovingToIdx(siblings, index);
}

function priorityToDisplayOrder(
  p: Priority,
  projectId: ProjectId | null,
  store: TasksStore,
): number | null {
  switch (p) {
    case Priority.Next:
      return getNextDisplayOrder(projectId, store);
    case Priority.PrioritizeNext:
    case Priority.PrioritizeLater:
      return null;
    case Priority.Later:
      const siblings: PlannedTask[] =
        store.byProject.get(projectId)?.filter(isPlanned) ?? [];
      return getDisplayOrderForMovingToIdx(siblings, siblings.length);
    default:
      assertNever(p);
  }
}

function isPlanningTaskNeeded(
  projectId: ProjectId | null,
  store: TasksStore,
): boolean {
  const { siblings, index } = getNextIndex(store, projectId);
  const nextTask = siblings[index];
  return (
    nextTask?.special?.type !== 'planning' ||
    nextTask.special.project !== projectId
  );
}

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
    const project = taskStore.projects.find((p) => p.id === projectId);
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
            <option key={p.id} value={p.id}>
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
