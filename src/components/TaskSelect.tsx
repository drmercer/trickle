import {
  Combobox,
  ComboboxInput,
  ComboboxPopover,
  ComboboxList,
  ComboboxOption,
} from "@reach/combobox";
import "@reach/combobox/styles.css";
import { useTaskStore } from "../db/hooks/taskstore";
import { sid, Task } from "../types/task";

export interface TaskSelectProps {
  onSelect: (t: Task) => void
}

export function TaskSelect({ onSelect }: TaskSelectProps) {
  const { open, byParent } = useTaskStore();

  function taskDesc(t: Task): string {
    const childrenCount = byParent.get(sid(t))?.length ?? 0;
    return `${t.text}${childrenCount ? ` (${childrenCount} sub-tasks)` : ''} (${sid(t).slice(-10)})`
  }

  return <Combobox
    aria-label="Choose a parent task"
    openOnFocus
    onSelect={(value) => {
      const t = open.find(t => value === taskDesc(t));
      if (t) {
        onSelect(t);
      } else {
        console.warn(`No task found for "${value}"`)
      }
    }}
  >
    <ComboboxInput selectOnClick />
    <ComboboxPopover>
      <ComboboxList>
        {/* TODO sort children properly beneath their parents */}
        {open.map(t => {
          const text = taskDesc(t);
          return (
            <ComboboxOption key={sid(t)} value={text} />
          )
        })}
      </ComboboxList>
    </ComboboxPopover>
  </Combobox>
}
