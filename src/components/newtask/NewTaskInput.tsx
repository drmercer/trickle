import { useState } from 'react';
import { NewTask } from '../../types/task';
import { Input } from '../ui/Input';
import { classList } from '../../fn/classlist';
import s from './NewTaskInput.module.css';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useTaskStore } from '../../db/hooks/taskstore';
import { parseUserText, parsedOptionLabel } from '../../fn/task/shorthand';

export interface NewTaskInputProps {
  addTask: (
    newTask: Omit<NewTask, 'displayOrder' | 'projectId'>,
  ) => Promise<unknown>;
  className?: string;
  showSuggestions?: boolean;
}

export function NewTaskInput({
  addTask,
  className,
  showSuggestions,
}: NewTaskInputProps) {
  const [newTaskText, setNewTaskText] = useState('Foo !u 10am');
  const [isFocused, setFocused] = useState(false);
  const taskStore = useTaskStore();

  const {
    taskText,
    parsedOptions,
    suggestions,
    instanceOfProject,
    doableAfter,
    urgentAt,
  } = parseUserText(newTaskText, taskStore);

  const [rootRef] = useAutoAnimate();
  const [optionsRef] = useAutoAnimate();

  async function submit(): Promise<boolean> {
    const text = taskText;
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
        text,
        urgent: urgentAt
          ? {
              at: urgentAt,
            }
          : undefined,
        doable: doableAfter ? { at: doableAfter } : undefined,
        instanceOfProject: instanceOfProject?.id ?? null,
      });
      return true;
    } catch (e) {
      console.error(e);
      setNewTaskText(text);
      return false;
    }
  }

  return (
    <div className={classList(s.NewTaskInput, className)}>
      <Input
        className={s.input}
        onFocusChange={setFocused}
        type="text"
        // These two are intended to disable Brave for Android's password autofill bar
        name="activityname"
        autoComplete="off"
        enterKeyHint="done"
        value={newTaskText}
        onInput={(e) => setNewTaskText(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
            e.currentTarget.focus();
          }
        }}
      />
      <div ref={rootRef}>
        {(showSuggestions || newTaskText || isFocused) && (
          <div className={s.suggestions}>
            {/* Double div because autoAnimate doesn't like directly-nested containers */}
            <div ref={optionsRef}>
              {parsedOptions
                .filter((o) => !!o.parsed)
                .map((o, i) => (
                  <span
                    className={classList(s.suggestion, o.valid && s.applied)}
                    key={(o.parsed?.kind ?? o.keyword) + i + o.valid}
                  >
                    {parsedOptionLabel(o)}
                  </span>
                ))}
              {suggestions.map((suggestion) => (
                <span className={s.suggestion} key={'s_' + suggestion.kind}>
                  {suggestion.text}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
