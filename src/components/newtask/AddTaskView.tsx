import { useState } from "react";
import { useTaskAdd } from "../../db/hooks/task";
import { isPlanned, PlannedTask, TasksStore } from "../../types/task";
import { getDisplayOrderForMovingToIdx } from "../../fn/task/plan";
import s from './AddTaskView.module.css';
import { parseUserDate } from "../../utils/userdate";
import { useShowAlert } from "../providers/AlertsProvider";
import { useTaskStore } from "../../db/hooks/taskstore";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import ButtonStyles from '../ui/Button.module.css';
import { stripLink } from "../../fn/task/link";
import { ProjectId } from "../../types/project";
import { assertNever } from "../../utils/assert";
import { headTaskAncestryForStore } from "../../fn/task/parent";

enum Priority {
  Next = 'next',
  PrioritizeNext = 'pnext',
  PrioritizeLater = 'plater',
}

function getNextIndex(store: TasksStore, projectId: ProjectId | null) {
  const { byProject } = store;
  const { ancestry } = headTaskAncestryForStore(store);
  const activeProjects = new Set<ProjectId | null>([
    ...ancestry.map(t => t.instanceOfProject),
    null, // root project is always active
  ]);
  const siblings: PlannedTask[] = byProject.get(projectId)?.filter(isPlanned) ?? [];
  // If that project is currently active, put the new task *after* the active task (don't interrupt the user)
  const index = activeProjects.has(projectId) ? 1 : 0;
  return { siblings, index };
}


function getNextDisplayOrder(projectId: ProjectId | null, store: TasksStore): number {
  const { siblings, index } = getNextIndex(store, projectId);
  return getDisplayOrderForMovingToIdx(siblings, index);
}

function priorityToDisplayOrder(p: Priority, projectId: ProjectId | null, store: TasksStore): number | null {
  switch (p) {
    case Priority.Next:
      return getNextDisplayOrder(projectId, store);
    case Priority.PrioritizeNext:
    case Priority.PrioritizeLater:
      return null;
    default:
      assertNever(p);
  }
}

function isPlanningTaskNeeded(projectId: ProjectId | null, store: TasksStore): boolean {
  const { siblings, index } = getNextIndex(store, projectId);
  const nextTask = siblings[index];
  return nextTask?.special?.type !== 'planning' || nextTask.special.project !== projectId;
}

export interface AddTaskProps {
  onTaskAdded?: (saved: Promise<boolean>) => void
}

export function AddTaskView({ onTaskAdded }: AddTaskProps) {

  const taskStore = useTaskStore();
  const [newTaskText, setNewTaskText] = useState('');
  const [projectId, setProjectId] = useState<ProjectId | null>(null);
  const [priority, setPriority] = useState(Priority.PrioritizeLater);
  const showAlert = useShowAlert();

  const addTask = useTaskAdd();

  async function asyncSubmit(): Promise<boolean> {
    const text = newTaskText;
    if (text === 'throw an error please') {
      throw new Error('test error because user said to');
    }
    if (!text) {
      // Do nothing because no text
      return true;
    }
    const project = taskStore.projects.find(p => p.id === projectId);
    const displayOrder = priorityToDisplayOrder(priority, projectId, taskStore);
    // Only add a planning task if there's not already one there
    const planningTaskNeeded = priority === Priority.PrioritizeNext && isPlanningTaskNeeded(projectId, taskStore);
    try {
      if (text === 'fail please') {
        throw new Error('test failure because user said to');
      }
      setNewTaskText('');
      const urgentAt = parseUserDate(text);
      await Promise.all([
        addTask({
          text,
          displayOrder,
          urgentAt: urgentAt?.getTime() ?? null,
          projectId,
        }),
        planningTaskNeeded && addTask({
          text: `Plan unprioritized tasks`,
          displayOrder: getNextDisplayOrder(projectId, taskStore),
          projectId,
          special: {
            type: 'planning',
            project: projectId,
          },
        }),
      ]);
      showAlert(`Added activity ${project ? `to "${stripLink(project.title)}"` : ''}`, 'success')
      return true;
    } catch (e) {
      console.error(e);
      showAlert(`Failed to add activity. (${(e as any)?.message})`, 'error')
      setNewTaskText(text);
      return false;
    }
  }

  function submit() {
    const saved = asyncSubmit();
    onTaskAdded?.(saved);
  }

  return <form onSubmit={(e) => {
    e.preventDefault();
    submit();
  }}>
    <header className={s.header}>
      Add an activity
    </header>
    <Input
      className={s.input}
      type="text"
      // These two are intended to disable Brave for Android's password autofill bar
      name="activityname"
      autoComplete="off"
      enterKeyHint="done"
      value={newTaskText}
      onInput={e => setNewTaskText(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submit();
          e.currentTarget.focus();
        }
      }}
    />
    <div>
      <select
        className={`${ButtonStyles.Button} ${s.select}`}
        defaultValue={projectId || ''}
        onChange={e => setProjectId((e.currentTarget.value || null) as ProjectId | null)}
      >
        <option value=''>My day</option>
        {taskStore.projects.map(p => (
          <option key={p.id} value={p.id}>{p.title}</option>
        ))}
      </select>
      <select
        className={`${ButtonStyles.Button} ${s.select}`}
        defaultValue={priority}
        onChange={e => setPriority(e.currentTarget.value as Priority)}
      >
        <option value={Priority.Next}>Do next</option>
        <option value={Priority.PrioritizeNext}>Sort next</option>
        <option value={Priority.PrioritizeLater}>Sort later</option>
      </select>
      <Button className={s.submit} type="submit">
        Add
      </Button>
    </div>
  </form>
}
