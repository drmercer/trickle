import { useState } from "react";
import { useTaskAdd } from "../db/hooks/task";
import { isPlanned, PlannedTask, TasksStore } from "../types/task";
import { getDisplayOrderForMovingToIdx } from "../fn/task/plan";
import s from './AddTaskView.module.css';
import { parseUserDate } from "../utils/userdate";
import { useShowAlert } from "./providers/AlertsProvider";
import { useTaskStore } from "../db/hooks/taskstore";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import ButtonStyles from './ui/Button.module.css';
import { stripLink } from "../fn/task/link";
import { ProjectId } from "../types/project";
import { assertNever } from "../utils/assert";
import { headTaskAncestryForStore } from "../fn/task/parent";

enum Priority {
  Next = 'next',
  PrioritizeNext = 'pnext',
  PrioritizeLater = 'plater',
}

function priorityToDisplayOrder(p: Priority, projectId: ProjectId | null, store: TasksStore): number | null {
  const { byProject } = store;
  const { ancestry } = headTaskAncestryForStore(store);
  const activeProjects = new Set<ProjectId | null>([
    ...ancestry.map(t => t.instanceOfProject),
    null, // root project is always active
  ]);
  const siblings: PlannedTask[] = byProject.get(projectId)?.filter(isPlanned) ?? [];

  switch (p) {
    case Priority.Next:
      // If that project is currently active, put the new task *after* the active task (don't interrupt the user)
      const index = activeProjects.has(projectId) ? 1 : 0;
      return getDisplayOrderForMovingToIdx(siblings, index);
    case Priority.PrioritizeNext:
    case Priority.PrioritizeLater:
      return null;
    default:
      assertNever(p);
  }
}

export interface AddTaskProps {
  onTaskAdded?: (saved: Promise<boolean>) => void
}

export function AddTaskView({ onTaskAdded }: AddTaskProps) {

  const taskStore = useTaskStore();
  const [newTaskText, setNewTaskText] = useState('');
  // TODO build TaskSelect but for Projects
  const [projectId, _setProjectId] = useState<ProjectId | null>(null);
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
    try {
      if (text === 'fail please') {
        throw new Error('test failure because user said to');
      }
      setNewTaskText('');
      const urgentAt = parseUserDate(text);
      await addTask({
        text,
        displayOrder,
        urgentAt: urgentAt?.getTime() ?? null,
        projectId,
      });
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
    {/* TODO make TaskSelect but for Projects */}
    {/* {!hideProject && <div>
      <label>
        Parent:
        <TaskSelect
          onSelect={t => setProjectId(t?._id ?? null)}
          selected={parentTask}
          context={context}
        />
      </label>
    </div>} */}
    <div>
      <select
        className={`${ButtonStyles.Button} ${s.select}`}
        defaultValue={priority}
        onChange={e => setPriority(e.currentTarget.value as Priority)}
      >
        <option value={Priority.Next}>Priority: Do next</option>
        <option value={Priority.PrioritizeNext}>Priority: Prioritize next</option>
        <option value={Priority.PrioritizeLater}>Priority: Prioritize later</option>
      </select>
      <Button className={s.submit} type="submit">
        Add activity
      </Button>
    </div>
  </form>
}
