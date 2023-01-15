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
import { sid, Task } from "../types/task";

export interface TaskSelectProps {
  onSelect: (t: Task | undefined) => void
  selected: Task | undefined
}

(globalThis as any).__DEV__ = true

export function TaskSelect({ onSelect, selected }: TaskSelectProps) {
  const { open, byParent } = useTaskStore();
  const [isOpen, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  function taskDesc(t: Task): string {
    const childrenCount = byParent.get(sid(t))?.length ?? 0;
    return `${t.text}${childrenCount ? ` (${childrenCount} sub-tasks)` : ''} (${sid(t).slice(-10)})`
  }
  const noParent = '(no parent)';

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
        onBlur={() => setOpen(false)}
        value={searchText}
        onInput={e => setSearchText(e.currentTarget.value)}
      />
    </> : <>
      <button onClick={() => setOpen(true)}>{selected ? `Parent: ${selected.text}` : noParent}</button>
    </>}

    <ComboboxPopover>
      <ComboboxList persistSelection>
        <ComboboxOption value={noParent} />
        {/* TODO sort children properly beneath their parents */}
        {open
          .filter(t => !searchText || t.text.toLocaleLowerCase().includes(searchText.toLocaleLowerCase()))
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
