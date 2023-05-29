import { useState } from "react";
import { useTaskAdd } from "../db/hooks/task";
import { isPlanned, TaskId } from "../types/task";
import { getDisplayOrderForMovingToIdx } from "../fn/task/plan";
import s from './AddTaskView.module.css';
import { parseUserDate } from "../utils/userdate";
import { useShowAlert } from "./providers/AlertsProvider";
import { useProjectById, useTasksByProject } from "../db/hooks/taskstore";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import ButtonStyles from './ui/Button.module.css';
import { stripLink } from "../fn/task/link";
import { ProjectId } from "../types/project";

export interface AddTaskProps {
  defaultText?: string
  defaultProject?: ProjectId
  context?: TaskId
  hideProject?: boolean
  // TODO pass in an index, and treat index=undefined as prioritizeLater=true
  prioritizeLater?: boolean
  onTaskAdded?: (saved: Promise<boolean>) => void
}

export function AddTaskView({ defaultText, defaultProject, hideProject, context, onTaskAdded, prioritizeLater = false }: AddTaskProps) {

  const [newTaskText, setNewTaskText] = useState(defaultText ?? '');
  // TODO build TaskSelect but for Projects
  const [projectId, _setProjectId] = useState<ProjectId | null>(defaultProject || null);
  // MAX_SAFE_INTEGER is a hacky way to say "add it to the end of the queue"
  const [newTaskIndex, setNewTaskIndex] = useState<number | undefined>(prioritizeLater ? undefined : Number.MAX_SAFE_INTEGER);
  const showAlert = useShowAlert();

  const project = useProjectById(projectId);

  const currentPlan = useTasksByProject(projectId).filter(isPlanned);

  const addTask = useTaskAdd();

  async function asyncSubmit(): Promise<boolean> {
    const position = newTaskIndex;
    const text = newTaskText;
    if (text === 'throw an error please') {
      throw new Error('test error because user said to');
    }
    if (!text) {
      // Do nothing because no text
      return true;
    }
    try {
      if (text === 'fail please') {
        throw new Error('test failure because user said to');
      }
      setNewTaskText('');
      // setProjectId(null); // Don't clear this because it's friggin annoying. TODO make a better TaskSelect
      const urgentAt = parseUserDate(text)
      const displayOrder = position !== undefined ? getDisplayOrderForMovingToIdx(currentPlan, position) : null;
      await addTask({
        text,
        displayOrder,
        urgentAt: urgentAt?.getTime() ?? null,
        // Important to check hideProject here because projectId persists across page transitions
        projectId: (hideProject ? defaultProject : projectId) ?? null,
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
    <label>
      Add an activity:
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
    </label>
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
      <label>
        Priority:
        <select className={`${ButtonStyles.Button} ${s.select}`} defaultValue={prioritizeLater ? 'plater' : 'later'} onChange={e => {
          let index: number | undefined;
          switch (e.currentTarget.value) {
            case "plater":
              index = undefined;
              break;
            case "next":
              index = 1;
              break;
            case "now":
              index = 0;
              break;
            case "later":
              // lel hacky
              index = Number.MAX_SAFE_INTEGER;
              break;
          }
          setNewTaskIndex(index);
        }}>
          <option value="plater">Prioritize later</option>
          <option value="next">Do next</option>
          <option value="now">Do right now</option>
          {/* TODO remove "Do later" and use a draggable cursor in the plan list instead */}
          <option value="later">Do later</option>
        </select>
      </label>
    </div>
    <div>
      <Button className={s.submit} type="submit">
        Add
      </Button>
    </div>
  </form>
}
