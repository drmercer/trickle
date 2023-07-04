import { useState } from "react";
import { NewTask } from "../../types/task";
import { useShowAlert } from "../providers/AlertsProvider";
import { parseUserDate } from "../../utils/userdate";
import { Input } from "../ui/Input";
import { classList } from "../../fn/classlist";
import s from './NewTaskInput.module.css';
import { useAutoAnimate } from "@formkit/auto-animate/react";

export interface NewTaskInputProps {
  addTask: (newTask: Omit<NewTask, 'displayOrder' | 'projectId'>) => void
  className?: string
}

export function NewTaskInput({ addTask, className }: NewTaskInputProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [isFocused, setFocused] = useState(false);
  const showAlert = useShowAlert();
  const [rootRef] = useAutoAnimate();

  async function submit(): Promise<boolean> {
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
      const urgentAt = parseUserDate(text)
      await addTask({
        text,
        urgentAt: urgentAt?.getTime() ?? null,
      });
      showAlert(`Added activity`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      showAlert(`Failed to add activity. (${(e as any)?.message})`, 'error');
      setNewTaskText(text);
      return false;
    }
  }

  return <div className={classList(s.NewTaskInput, className)} ref={rootRef}>
    <Input
      className={s.input}
      onFocusChange={setFocused}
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
    {(newTaskText || isFocused) && <div>TODO special options here</div>}
  </div>
}
