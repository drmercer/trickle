import {
  Combobox,
  ComboboxInput,
  ComboboxPopover,
  ComboboxList,
  ComboboxOption,
} from "@reach/combobox";
import "@reach/combobox/styles.css";
import { useGroupedOpenTasks } from "../db/hooks/task";
import { sid, Task } from "../types/task";

export interface TaskSelectProps {
  onSelect: (t: Task) => void
}

export function TaskSelect({ onSelect }: TaskSelectProps) {
  const groupedTasks = useGroupedOpenTasks();

  if (!groupedTasks) {
    return <></>
  }

  function taskDesc(t: Task): string {
    const childrenCount = groupedTasks?.byParent[sid(t)]?.children?.length ?? 0;
    return `${t.text}${childrenCount ? ` (${childrenCount} sub-tasks)` : ''} (${sid(t).slice(-10)})`
  }

  return <Combobox
    aria-label="Choose a parent task"
    openOnFocus
    onSelect={(value) => {
      const t = groupedTasks.all.find(t => value === taskDesc(t));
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
        {groupedTasks.all.map(t => {
          const text = taskDesc(t);
          return (
            <ComboboxOption key={sid(t)} value={text} />
          )
        })}
      </ComboboxList>
    </ComboboxPopover>
  </Combobox>
}
