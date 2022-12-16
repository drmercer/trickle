import { useState } from "react";
import { useTaskAdd } from "../db/hooks/task";
import { PlannedTask } from "../types/task";
import { getDisplayOrderForMovingToIdx } from "../fn/task/plan";
import s from './AddTaskView.module.css';
import { parseUserDate } from "../utils/userdate";

const UrgentRegex = /u@(?<time>\S+)/;

export interface AddTaskProps {
  currentPlan: PlannedTask[]
  defaultText?: string
}

export function AddTaskView({ defaultText, currentPlan }: AddTaskProps) {

  const [newTaskText, setNewTaskText] = useState(defaultText ?? '');

  const addTask = useTaskAdd();
  async function addAtIndex(position: number | undefined) {
    const text = newTaskText;
    if (text === 'throw an error please') {
      throw new Error('test error because user said to');
    }
    try {
      setNewTaskText('');
      const time = UrgentRegex.exec(text)?.groups?.time;
      const parsed = time ? parseUserDate(time) : undefined;
      const cleanText = parsed ? text.replace(UrgentRegex, '').trim() : text;
      const displayOrder = position !== undefined ? getDisplayOrderForMovingToIdx(currentPlan, position) : null;
      console.log('Adding task at index', position, { text, displayOrder, time, parsed })
      await addTask({
        text: cleanText,
        displayOrder,
        urgentAt: parsed?.getTime() ?? null,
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
