import { useState } from "react";
import { useTaskAdd } from "../db/hooks/task";
import { isPlanned, Task, TaskId } from "../types/task";
import { getDisplayOrderForMovingToIdx } from "../fn/task/plan";
import s from './AddTaskView.module.css';
import { parseUserDate } from "../utils/userdate";
import { TaskSelect } from "./TaskSelect";
import { useShowAlert } from "./providers/AlertsProvider";
import { useTaskById, useTasksByParent } from "../db/hooks/taskstore";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import ButtonStyles from './ui/Button.module.css';
import { stripLink } from "../fn/task/link";

export interface AddTaskProps {
  defaultText?: string
  defaultParent?: TaskId
  context?: TaskId
  hideParent?: boolean
  // TODO pass in an index, and treat index=undefined as prioritizeLater=true
  prioritizeLater?: boolean
}

export function AddTaskView({ defaultText, defaultParent, hideParent, context, prioritizeLater = false }: AddTaskProps) {

  const [newTaskText, setNewTaskText] = useState(defaultText ?? '');
  const [parentId, setParentId] = useState<TaskId | null>(defaultParent || null);
  // MAX_SAFE_INTEGER is a hacky way to say "add it to the end of the queue"
  const [newTaskIndex, setNewTaskIndex] = useState<number | undefined>(prioritizeLater ? undefined : Number.MAX_SAFE_INTEGER);
  const showAlert = useShowAlert();

  const parentTask = useTaskById(parentId);

  const currentPlan = useTasksByParent(parentId).filter(isPlanned);

  const addTask = useTaskAdd();
  async function submit() {
    const position = newTaskIndex;
    const text = newTaskText;
    if (text === 'throw an error please') {
      throw new Error('test error because user said to');
    }
    try {
      if (text === 'fail please') {
        throw new Error('test failure because user said to');
      }
      setNewTaskText('');
      // setParentId(null); // Don't clear this because it's friggin annoying. TODO make a better TaskSelect
      const urgentAt = parseUserDate(text)
      const displayOrder = position !== undefined ? getDisplayOrderForMovingToIdx(currentPlan, position) : null;
      console.log('Adding task at index', position, { text, displayOrder, urgentAt })
      await addTask({
        text,
        displayOrder,
        urgentAt: urgentAt?.getTime() ?? null,
        // Important to check hideParent here because parentId persists across page transitions
        parentId: (hideParent ? defaultParent : parentId) ?? null,
      });
      showAlert(`Added activity ${parentTask ? `to "${stripLink(parentTask.text)}"` : ''}`, 'success')
    } catch (e) {
      console.error(e);
      showAlert(`Failed to add activity. (${(e as any)?.message})`, 'error')
      setNewTaskText(text);
    }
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
    {!hideParent && <div>
      <label>
        Parent:
        <TaskSelect
          onSelect={t => setParentId(t?._id ?? null)}
          selected={parentTask}
          context={context}
        />
      </label>
    </div>}
    <div>
      <label>
        Priority:
        <select className={ButtonStyles.Button} defaultValue={prioritizeLater ? 'plater' : 'later'} onChange={e => {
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
