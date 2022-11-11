import { useState } from "react";
import { useTaskUpdates } from "../db/react/hooks";
import { sid, Task } from "../types/task";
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
import { SortableHandle } from "./SortableHandle";


export interface TaskListProps {
  tasks: Task[]
}

export function TaskList({ tasks, }: TaskListProps) {
  const updateTasks = useTaskUpdates();

  const taskIds = tasks.map(sid);

  const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);

  function setTaskIsSelected(t: Task, isSelected: boolean) {
    if (isSelected) {
      setSelectedTask(t);
    } else if (selectedTask === t) {
      setSelectedTask(undefined);
    }
  }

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
      const activeTask = tasks.find(t => sid(t) === active.id);
      const overTaskIndex = tasks.findIndex(t => sid(t) === over.id);
      if (!activeTask) {
        throw new Error('Wat - no active task');
      }
      updateTasks(moveTaskToIdx(tasks, activeTask, overTaskIndex));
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
            <li key={sid(t)}>
              <SortableHandle id={sid(t)}>
                <TaskListItem
                  task={t}
                  plannedList={tasks}
                  selected={t === selectedTask}
                  onSelectedChange={setTaskIsSelected}
                />
              </SortableHandle>
            </li>
          )}
        </ul>
      </SortableContext>
    </DndContext>
  </div>
}
