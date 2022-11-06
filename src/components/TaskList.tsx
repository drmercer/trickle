import { useState } from "react";
import { TaskUpdate } from "../../convex/task/update";
import { useTaskUpdate } from "../db/react/hooks";
import { sortByDisplayOrder, Task } from "../types/task";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { TaskListItem } from "./TaskListItem";
import { moveTaskToIdx } from "../utils/list";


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

  const taskIds = tasks.map(t => t._id.toString());

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      // setItems((items) => {
      //   const oldIndex = items.indexOf(active.id);
      //   const newIndex = items.indexOf(over.id);

      //   return arrayMove(items, oldIndex, newIndex);
      // });
      const activeTaskIndex = tasks.findIndex(t => t._id.toString() === active.id);
      const overTaskIndex = tasks.findIndex(t => t._id.toString() === over.id);
      updateTasks(moveTaskToIdx(tasks, activeTaskIndex, overTaskIndex));
    }
  }

  return <div>
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={taskIds}
        strategy={verticalListSortingStrategy}
      >
        <ul>
          {tasks.map((t) =>
            <TaskListItem key={t._id.toString()} task={t}>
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
            </TaskListItem>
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
      </SortableContext>
    </DndContext>
  </div>
}
