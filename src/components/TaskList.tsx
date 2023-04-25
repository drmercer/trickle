import { useStableKeyGetter, useTaskUpdates } from "../db/hooks/task";
import { PlannedTask, Task } from "../types/task";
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
import { moveTaskToIdx } from "../fn/task/plan";
import { SortableTaskListItem } from "./SortableTaskListItem";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { usePauseAnimationsWhile } from "../hooks/animate";


export interface TaskListProps {
  tasks: PlannedTask[]
  selectedTaskId?: string
  onSelectedChange?: (t: Task, newSelected: boolean) => void
}

export function TaskList({ tasks, selectedTaskId, onSelectedChange }: TaskListProps) {
  const updateTasks = useTaskUpdates();

  const taskIds = tasks.map(t => t._id);

  const [unscheduledUnplannedRef, enableAnimations] = useAutoAnimate();
  const pauseAnimationsWhile = usePauseAnimationsWhile(enableAnimations);
  const stableKey = useStableKeyGetter();

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      // setItems((items) => {
      //   const oldIndex = items.indexOf(active.id);
      //   const newIndex = items.indexOf(over.id);

      //   return arrayMove(items, oldIndex, newIndex);
      // });
      const activeTask = tasks.find(t => t._id === active.id);
      const overTaskIndex = tasks.findIndex(t => t._id === over.id);
      if (!activeTask) {
        throw new Error('Wat - no active task on drag end');
      }
      pauseAnimationsWhile(() => updateTasks(moveTaskToIdx(tasks, activeTask, overTaskIndex)));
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
        <ol ref={unscheduledUnplannedRef as any} style={{ listStyle: 'none', padding: 0 }}>
          {tasks.map((t) =>
            <li key={stableKey(t._id)}>
              <SortableTaskListItem
                task={t}
                selected={t._id === selectedTaskId}
                onSelectedChange={onSelectedChange}
              />
            </li>
          )}
        </ol>
      </SortableContext>
    </DndContext>
  </div>
}
