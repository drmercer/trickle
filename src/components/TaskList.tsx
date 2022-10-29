import { useState } from "react";
import { useTaskUpdate } from "../db/react/hooks";
import { Task } from "../types/task";

export interface TaskListProps {
  tasks: Task[]
}

export function TaskList({ tasks, }: TaskListProps) {
  const [selectedTasks, setSelectedTasks] = useState<Task[]>([]);
  const updateTask = useTaskUpdate();

  function updateAll(update: Partial<Task>) {
    selectedTasks.forEach(t => updateTask({ ...t, ...update }));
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
            {`${t.text} (${t._id})`}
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
      </p>
    </>}
  </div>
}
