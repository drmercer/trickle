import { useState } from "react";
import { NewTask } from "../../types/task";
import { useShowAlert } from "../providers/AlertsProvider";
import { Input } from "../ui/Input";
import { classList } from "../../fn/classlist";
import s from './NewTaskInput.module.css';
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { useTaskStore } from "../../db/hooks/taskstore";
import { parseUserText, parsedOptionLabel } from "../../fn/task/shorthand";

export interface NewTaskInputProps {
  addTask: (newTask: Omit<NewTask, 'displayOrder' | 'projectId'>) => Promise<unknown>
  className?: string
  showSuggestions?: boolean
}

export function NewTaskInput({ addTask, className, showSuggestions }: NewTaskInputProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [isFocused, setFocused] = useState(false);
  const showAlert = useShowAlert();
  const taskStore = useTaskStore();

  const { taskText, parsedOptions, instanceOfProject, urgentAt } = parseUserText(newTaskText, taskStore)

  const [rootRef] = useAutoAnimate();
  const [optionsRef] = useAutoAnimate();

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
      await addTask({
        text: taskText,
        urgentAt: urgentAt ?? null,
        instanceOfProject: instanceOfProject?.id ?? null,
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

  return <div className={classList(s.NewTaskInput, className)}>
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
    <div ref={rootRef}>
      {(showSuggestions || newTaskText || isFocused) && <div>
        {/* Double div because autoAnimate doesn't like directly-nested containers */}
        <div ref={optionsRef}>
          {parsedOptions.map((o, i) =>
            <div key={o.keyword + i}>{parsedOptionLabel(o)},&nbsp;</div>
          )}
          <div>TODO suggestions</div>
        </div>
      </div>}
    </div>
  </div>
}
