import { useState } from "react";
import { useTaskAdd } from "../db/hooks/task";
import { isPlanned, TaskId } from "../types/task";
import { getDisplayOrderForMovingToIdx } from "../fn/task/plan";
import s from './AddTaskView.module.css';
import { parseUserDate } from "../utils/userdate";
import { TaskSelect } from "./TaskSelect";
import { useShowAlert } from "./providers/AlertsProvider";
import { useTaskById, useTasksByParent } from "../db/hooks/taskstore";

export interface AddTaskProps {
  defaultText?: string
  defaultParent?: TaskId
}

export function AddTaskView({ defaultText, defaultParent }: AddTaskProps) {

  const [newTaskText, setNewTaskText] = useState(defaultText ?? '');
  const [parentId, setParentId] = useState<TaskId | null>(defaultParent || null);
  const showAlert = useShowAlert();

  const parentTask = useTaskById(parentId);

  const currentPlan = useTasksByParent(parentId).filter(isPlanned);

  const addTask = useTaskAdd();
  async function addAtIndex(position: number | undefined) {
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
        parentId,
      });
      showAlert("Added task!", 'success')
    } catch (e) {
      console.error(e);
      showAlert(`Failed to add task. (${(e as any)?.message})`, 'error')
      setNewTaskText(text);
    }
  }

  const addNow = () => addAtIndex(0);
  const addNext = () => addAtIndex(1);
  const addLater = () => addAtIndex(currentPlan.length);
  const addUnprioritized = () => addAtIndex(undefined);

  return <div>
    <label>
      Add a task:
      <input
        className={s.input}
        type="text"
        value={newTaskText}
        onInput={e => setNewTaskText(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addUnprioritized();
          }
        }}
      />
    </label>
    <div>
      <label>
        Parent task:
        <TaskSelect
          onSelect={t => setParentId(t?._id ?? null)}
          selected={parentTask}
        />
      </label>
    </div>
    <div>
      <button onClick={addUnprioritized}>
        Prioritize later
      </button>
      <button onClick={addNext}>
        Do next
      </button>
      <button onClick={addNow}>
        Do right now
      </button>
      <button onClick={addLater}>
        Do later
      </button>
    </div>
  </div>
}
