import { useStableKeyGetter, useTaskUpdates } from "../../db/hooks/task";
import { PlannedTask, Task } from "../../types/task";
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
import { moveTaskToIdx } from "../../fn/task/plan";
import { SortableTaskListItem } from "./SortableTaskListItem";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { usePauseAnimationsWhile } from "../../hooks/animate";
import { useState } from "react";
import { SortableListItem } from "./SortableListItem";
import { isString } from "../../utils/guards";
import { delay } from "../../utils/async";


export interface TaskListProps {
  tasks: PlannedTask[]
  selectedTaskId?: string
  onSelectedChange?: (t: Task, newSelected: boolean) => void
  allowAddingTasks?: boolean
}

const NewTaskPlaceholder = 'NewTaskPlaceholder';

export function TaskList({ tasks, selectedTaskId, onSelectedChange, allowAddingTasks = false }: TaskListProps) {
  const updateTasks = useTaskUpdates();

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

  const [newTaskLocation, setNewTaskLocation] = useState<number>(() => tasks.length);
  const tasksWithPlaceholder: (Task | typeof NewTaskPlaceholder)[] = allowAddingTasks ? [
    ...tasks.slice(0, newTaskLocation),
    NewTaskPlaceholder,
    ...tasks.slice(newTaskLocation),
  ] : tasks;

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeTask = tasks.find(t => t._id === active.id);
      const overTaskIndex = tasks.findIndex(t => t._id === over.id);
      pauseAnimationsWhile(async () => {
        // TODO this logic is super complicated, find some way to factor it out
        if (!activeTask) {
          // moved placeholder
          const loc = newTaskLocation > overTaskIndex ? overTaskIndex : overTaskIndex + 1;
          setNewTaskLocation(loc);
          await delay(0);
        } else if (overTaskIndex === -1) {
          // moved task to where placeholder is
          if (tasks.indexOf(activeTask) < newTaskLocation) {
            setNewTaskLocation(loc => loc - 1);
          } else {
            setNewTaskLocation(loc => loc + 1);
          }
          await updateTasks(moveTaskToIdx(tasks, activeTask, newTaskLocation))
        } else {
          // moved task to where task is
          const fromIndex = tasks.indexOf(activeTask);
          // (if moving task from one side of NTL to the other, move NTL)
          if (overTaskIndex >= newTaskLocation && fromIndex < newTaskLocation) {
            setNewTaskLocation(loc => loc - 1);
          } else if (overTaskIndex < newTaskLocation && fromIndex >= newTaskLocation) {
            setNewTaskLocation(loc => loc + 1);
          }
          await updateTasks(moveTaskToIdx(tasks, activeTask, overTaskIndex))
        }
      });
    }
  }

  return <div>
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={tasksWithPlaceholder.map(i => isString(i) ? i : i._id)}
        strategy={verticalListSortingStrategy}
      >
        <ol ref={unscheduledUnplannedRef as any} style={{ listStyle: 'none', padding: 0 }}>
          {tasksWithPlaceholder.map((t) =>
            t !== NewTaskPlaceholder ? <li key={stableKey(t._id)}>
              <SortableTaskListItem
                task={t}
                selected={t._id === selectedTaskId}
                onSelectedChange={onSelectedChange}
              />
            </li> : <li key={NewTaskPlaceholder}>
              <SortableListItem id={NewTaskPlaceholder}>
                {dh => <div>(new tasks will be added here eventually){dh}</div>}
              </SortableListItem>
            </li>
          )}
        </ol>
      </SortableContext>
    </DndContext>
  </div>
}
