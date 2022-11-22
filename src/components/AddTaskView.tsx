import { useState } from "react";
import { useTaskAdd } from "../db/react/hooks";
import { PlannedTask } from "../types/task";
import { getDisplayOrderForMovingToIdx } from "../utils/task/plan";
import s from './AddTaskView.module.css';

export interface AddTaskProps {
  workspaceId: string
  currentPlan: PlannedTask[]
  defaultText?: string
}

export function AddTaskView({ workspaceId, defaultText, currentPlan }: AddTaskProps) {

  const [newTaskText, setNewTaskText] = useState(defaultText ?? '');

  const addTask = useTaskAdd();
  async function addAtIndex(position: number | undefined) {
    const text = newTaskText;
    try {
      setNewTaskText('');
      const displayOrder = position !== undefined ? getDisplayOrderForMovingToIdx(currentPlan, position) : null;
      console.log('Adding task at index', position, { text, displayOrder })
      await addTask({
        workspaceId,
        text,
        displayOrder,
      });
    } catch (e) {
      console.error(e);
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
        onKeyPress={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addUnprioritized();
          }
        }}
      />
    </label>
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
