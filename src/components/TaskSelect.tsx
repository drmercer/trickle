export { };
/* TODO rework to be ProjectSelect instead

import {
  Combobox,
  ComboboxInput,
  ComboboxPopover,
  ComboboxList,
  ComboboxOption,
} from "@reach/combobox";
import "@reach/combobox/styles.css";
import { useState } from "react";
import { useTaskStore } from "../db/hooks/taskstore";
import { stripLink } from "../fn/task/link";
import { ancestry } from "../fn/task/parent";
import { sid, Task, TaskId } from "../types/task";
import s from './TaskSelect.module.css';
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

export interface TaskSelectProps {
  onSelect: (t: Task | undefined) => void
  selected: Task | undefined
  context?: TaskId
}

// (globalThis as any).__DEV__ = true

export function TaskSelect({ onSelect, selected, context }: TaskSelectProps) {
  const { open, byParent, byId } = useTaskStore();
  const [isOpen, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  function taskDesc(t: Task): string {
    const childrenCount = byParent.get(sid(t))?.length ?? 0;
    return `${stripLink(t.text)}${childrenCount ? ` (${childrenCount} sub-activities)` : ''} (${sid(t).slice(-10)})`
  }
  const noParent = 'My Plan';

  const lowercaseSearch = searchText.toLocaleLowerCase();
  const contextAncestry = context && [...ancestry(byId, context)];
  const results: Task[] =
    (contextAncestry && !lowercaseSearch) ? contextAncestry
      : !lowercaseSearch ? open
        : open.filter(t => t.text.toLocaleLowerCase().includes(lowercaseSearch));

  return <Combobox
    as='span'
    aria-label="Choose a parent task"
    openOnFocus
    onSelect={(value) => {
      const t = value === noParent ? undefined : open.find(t => value === taskDesc(t));
      onSelect(t);
      setOpen(false);
      setSearchText('');
    }}
  >
    {isOpen ? <>
      <ComboboxInput
        as={Input}
        onBlur={() => setOpen(false)}
        value={searchText}
        onInput={e => setSearchText(e.currentTarget.value)}
        className={s.TaskSelect}
      />
    </> : <>
        <Button
          className={s.TaskSelect}
          onClick={() => setOpen(true)}
        >
          {selected ? `Parent: ${stripLink(selected.text)}` : noParent}
        </Button>
    </>}

    <ComboboxPopover>
      <ComboboxList persistSelection>
        <ComboboxOption value={noParent} />
        {/* TODO sort children properly beneath their parents * /}
        {results
          .slice(0, 5)
          .map(t => {
            const text = taskDesc(t);
            return (
              <ComboboxOption key={sid(t)} value={text} />
            )
          })
        }
      </ComboboxList>
    </ComboboxPopover>
  </Combobox>
}

*/
