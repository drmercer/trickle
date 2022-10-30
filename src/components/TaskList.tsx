import { useState } from "react";
import { TaskUpdate } from "../../convex/task/update";
import { useTaskUpdate } from "../db/react/hooks";
import { sortByDisplayOrder, Task } from "../types/task";

export interface TaskListProps {
  tasks: Task[]
}

function moveTasksTo(
  tasks: Task[],
  displayOrder: number,
): TaskUpdate[] {
  return tasks
    .slice()
    .sort(sortByDisplayOrder)
    .map((t, i) => ({
      ...t,
      displayOrder: displayOrder + i
    }))
}

export function TaskList({ tasks, }: TaskListProps) {
  const [selectedTasks, setSelectedTasks] = useState<Task[]>([]);
  const updateTasks = useTaskUpdate();

  function updateAll(update: Partial<Task>) {
    updateTasks(selectedTasks.map(t => ({ ...t, ...update })));
    setSelectedTasks([]);
  }

  return <div>
    <ul>
      {tasks.map((t, i) =>
        <li key={i}>
          <input
            type='checkbox'
            checked={selectedTasks.includes(t)}
            onChange={(e) => {
              if (e.currentTarget.checked) {
                setSelectedTasks((ts) => [...ts, t]);
              } else {
                setSelectedTasks((ts) => ts.filter(t2 => t2 !== t));
              }
            }}
          />
          <span>
            {`${t.text} (${t.displayOrder % (24 * 60 * 60 * 1000)})`}
          </span>
        </li>
      )}
    </ul>
    {!!selectedTasks.length && <>
      <p>{selectedTasks.length} tasks selected</p>
      <p>
        Actions:
        {selectedTasks.some(t => !t.complete) && <button
          onClick={() => updateAll({ complete: true })}
        >Complete all</button>}
        {selectedTasks.some(t => t.complete) && <button
          onClick={() => updateAll({ complete: false })}
        >Uncomplete all</button>}
        <button
          onClick={() => {
            const dest = tasks[0].displayOrder - selectedTasks.length;
            updateTasks(moveTasksTo(selectedTasks, dest));
            setSelectedTasks([]);
          }}
        >Move to top</button>
        <button
          onClick={() => {
            const dest = tasks.slice(-1)[0].displayOrder + 1;
            updateTasks(moveTasksTo(selectedTasks, dest));
            setSelectedTasks([]);
          }}
        >Move to bottom</button>
      </p>
    </>}
  </div>
}
