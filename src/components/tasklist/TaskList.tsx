import { useStableKeyGetter, useTaskAdd, useTaskUpdates } from "../../db/hooks/task";
import { NewTask, PlannedTask, Task, TaskId } from "../../types/task";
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
import { HasIdAndDisplayOrder, getDisplayOrderForMovingToIdx, moveTaskToIdx } from "../../fn/task/plan";
import { SortableTaskListItem } from "./SortableTaskListItem";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { usePauseAnimationsWhile } from "../../hooks/animate";
import { useState } from "react";
import { SortableListItem } from "./SortableListItem";
import { isString } from "../../utils/guards";
import { NewTaskPlaceholder, NewTaskPlaceholderId, insertPlaceholder, isPlaceholder, nextPlaceholderDisplayOrder } from "../../fn/task/newtaskplaceholder";
import { NewTaskPlaceholderItem } from "./NewTaskPlaceholderItem";
import { partition } from "../../fn/generic/array";
import { ProjectId } from "../../types/project";

export interface TaskListProps {
  projectId: ProjectId | null
  tasks: PlannedTask[]
  selectedTaskId?: string
  onSelectedChange?: (t: Task, newSelected: boolean) => void
  allowAddingTasks?: boolean
}

export function TaskList({ tasks, selectedTaskId, onSelectedChange, allowAddingTasks = false, projectId }: TaskListProps) {
  const updateTasks = useTaskUpdates();
  const addTask = useTaskAdd();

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

  function getDisplayOrderForIndex(i: number): number {
    return getDisplayOrderForMovingToIdx(tasks, i) ?? Number.POSITIVE_INFINITY;
  }

  const [newTaskDisplayOrder, setNewTaskDisplayOrder] = useState<number>(() => getDisplayOrderForIndex(tasks.length));
  const tasksWithPlaceholder = allowAddingTasks
    ? insertPlaceholder(tasks, newTaskDisplayOrder)
    : tasks;

  async function updateTasksAndPlaceholder(updates: readonly HasIdAndDisplayOrder<TaskId | NewTaskPlaceholderId>[]): Promise<unknown> {
    const [placeholderUpdates, taskUpdates] = partition<NewTaskPlaceholder, HasIdAndDisplayOrder<TaskId>>(updates, isPlaceholder);
    placeholderUpdates.forEach(update => {
      setNewTaskDisplayOrder(update.displayOrder);
    });
    return updateTasks(taskUpdates);
  }

  async function addTaskAtPlaceholder(t: Omit<NewTask, 'displayOrder'>) {
    setNewTaskDisplayOrder(ntdo => nextPlaceholderDisplayOrder(tasks, ntdo));
    await addTask({
      ...t,
      displayOrder: newTaskDisplayOrder,
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeTask = tasksWithPlaceholder.find(t => t._id === active.id);
      const overTaskIndex = tasksWithPlaceholder.findIndex(t => t._id === over.id);
      if (!activeTask) {
        throw new Error(`Failed to find list item with ID '${active.id}'`);
      }
      pauseAnimationsWhile(() => updateTasksAndPlaceholder(moveTaskToIdx<TaskId | NewTaskPlaceholderId>(tasksWithPlaceholder, activeTask, overTaskIndex)));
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
            !isPlaceholder(t) ? <li key={stableKey(t._id)}>
              <SortableTaskListItem
                task={t}
                selected={t._id === selectedTaskId}
                onSelectedChange={onSelectedChange}
              />
            </li> : <li key={t._id}>
              <SortableListItem id={t._id}>
                  {dh => <NewTaskPlaceholderItem dragHandle={dh} projectId={projectId} addTask={addTaskAtPlaceholder} />}
              </SortableListItem>
            </li>
          )}
        </ol>
      </SortableContext>
    </DndContext>
  </div>
}
