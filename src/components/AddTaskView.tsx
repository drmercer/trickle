import { useState } from "react";
import { useTaskAdd } from "../db/react/hooks";

export interface AddTaskProps {
  workspaceId: string
  defaultText?: string
}

export function AddTaskView({ workspaceId, defaultText }: AddTaskProps) {

  const [newTaskText, setNewTaskText] = useState(defaultText ?? '');

  const addTask = useTaskAdd();
  async function addNewTask() {
    const text = newTaskText;
    try {
      setNewTaskText('');
      await addTask(workspaceId, text);
    } catch (e) {
      console.error(e);
      setNewTaskText(text);
    }
  }

  return <div>
    Add a task:
    <input
      type="text"
      value={newTaskText}
      onInput={e => setNewTaskText(e.currentTarget.value)}
      onKeyPress={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addNewTask();
        }
      }}
    />
    <button onClick={addNewTask}>
      Add &quot;{newTaskText}&quot;
    </button>
  </div>
}
