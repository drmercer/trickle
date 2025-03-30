import { useStableKeyGetter, useTaskUpdates } from '../../db/hooks/task';
import type { Task, TaskId } from '../../types/task';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  MouseSensor,
  TouchSensor,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { moveTaskToIdx } from '../../fn/task/plan';
import { SortableTaskListItem } from './SortableTaskListItem';
import { useAutoAnimate } from '../../deps/autoanimate/react';
import { usePauseAnimationsWhile } from '../../hooks/animate';
import { SortableListItem } from './SortableListItem';
import {
  NewTaskPlaceholderId,
  isPlaceholder,
} from '../../fn/task/newtaskplaceholder';
import { NewTaskPlaceholderItem } from './NewTaskPlaceholderItem';
import type { NewTaskPlaceholderData } from '../../hooks/placeholder';
import { useActiveTasks } from '../../db/hooks/taskstore';
import { dropWhile } from '../../fn/generic/array';

export interface TaskListProps {
  newTaskPlaceholderData: NewTaskPlaceholderData;
  selectedTaskId?: string;
  onSelectedChange?: (t: Task, newSelected: boolean) => void;
}

export function TaskList({
  selectedTaskId,
  onSelectedChange,
  newTaskPlaceholderData,
}: TaskListProps) {
  const [unscheduledUnplannedRef, enableAnimations] = useAutoAnimate();
  const pauseAnimationsWhile = usePauseAnimationsWhile(enableAnimations);
  const stableKey = useStableKeyGetter();
  const updateTasks = useTaskUpdates();

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const {
    tasksAndPlaceholder,
    updateTasksAndPlaceholder,
    addTaskAtPlaceholder,
  } = newTaskPlaceholderData;

  const activeTasks = useActiveTasks();

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeTask = tasksAndPlaceholder.find((t) => t._id === active.id);
      const overTaskIndex = tasksAndPlaceholder.findIndex(
        (t) => t._id === over.id,
      );
      if (!activeTask) {
        throw new Error(`Failed to find list item with ID '${active.id}'`);
      }
      const updates = moveTaskToIdx<TaskId | NewTaskPlaceholderId>(
        tasksAndPlaceholder,
        activeTask,
        overTaskIndex,
      );
      pauseAnimationsWhile(() => updateTasksAndPlaceholder(updates));
    }
  }

  const listItems = dropWhile(
    tasksAndPlaceholder,
    (t) => t._id !== 'NewTaskPlaceholder' && activeTasks.has(t._id),
  );

  return (
    <div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={tasksAndPlaceholder.map((i) => i._id)}
          strategy={verticalListSortingStrategy}
        >
          <ol
            ref={unscheduledUnplannedRef}
            style={{ listStyle: 'none', padding: 0 }}
          >
            {listItems.map((t) =>
              !isPlaceholder(t) ? (
                <li key={stableKey(t._id)}>
                  <SortableTaskListItem
                    task={t}
                    selected={t._id === selectedTaskId}
                    onSelectedChange={onSelectedChange}
                    togglePrioritized={() =>
                      updateTasks([{ _id: t._id, displayOrder: null }])
                    }
                  />
                </li>
              ) : (
                <li key={t._id}>
                  <SortableListItem id={t._id}>
                    {(dh) => (
                      <NewTaskPlaceholderItem
                        dragHandle={dh}
                        addTask={addTaskAtPlaceholder}
                      />
                    )}
                  </SortableListItem>
                </li>
              ),
            )}
          </ol>
        </SortableContext>
      </DndContext>
    </div>
  );
}
