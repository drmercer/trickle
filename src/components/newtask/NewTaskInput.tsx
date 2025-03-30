import { useState } from 'react';
import type { NewTask } from '../../types/task';
import { Input } from '../ui/Input';
import { classList } from '../../fn/classlist';
import s from './NewTaskInput.module.css';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { useTaskStore } from '../../db/hooks/taskstore';
import { parseUserText, parsedOptionLabel } from '../../fn/task/shorthand';
import { preventDefaultAnd } from '../../utils/reactutils';

export interface NewTaskInputProps {
  addTask: (
    newTask: Omit<NewTask, 'displayOrder' | 'projectId'>,
  ) => Promise<unknown>;
  className?: string;
  showSuggestions?: boolean;
  filled?: boolean;
}

export function NewTaskInput({
  addTask,
  className,
  showSuggestions,
  filled,
}: NewTaskInputProps) {
  const [newTaskText, setNewTaskText] = useState('');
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
    <form
      className={classList(s.NewTaskInput, className)}
      onSubmit={preventDefaultAnd(submit)}
    >
      <Input
        className={s.input}
        disableAutofill
        enterKeyHint="done"
        value={newTaskText}
        onInput={setNewTaskText}
        filled={filled}
        placeholder="Add an activity..."
      />
      <div ref={rootRef}>
        {(showSuggestions || newTaskText.includes(' ')) && (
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
    </form>
  );
}
