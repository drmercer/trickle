import { useStableKeyGetter, useTaskAdd, useTaskUpdates } from "../../db/hooks/task";
import { PlannedTask, Task, TaskId } from "../../types/task";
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
import { SortableListItem } from "./SortableListItem";
import { NewTaskPlaceholderId, isPlaceholder } from "../../fn/task/newtaskplaceholder";
import { NewTaskPlaceholderItem } from "./NewTaskPlaceholderItem";
import { ProjectId } from "../../types/project";
import { useNewTaskPlaceholder } from "../../hooks/placeholder";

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

  const {
    tasksAndPlaceholder,
    updateTasksAndPlaceholder,
    addTaskAtPlaceholder,
  } = useNewTaskPlaceholder({
    showPlaceholder: allowAddingTasks,
    tasks,
    updateTasks,
    addTask,
  });

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeTask = tasksAndPlaceholder.find(t => t._id === active.id);
      const overTaskIndex = tasksAndPlaceholder.findIndex(t => t._id === over.id);
      if (!activeTask) {
        throw new Error(`Failed to find list item with ID '${active.id}'`);
      }
      const updates = moveTaskToIdx<TaskId | NewTaskPlaceholderId>(tasksAndPlaceholder, activeTask, overTaskIndex);
      pauseAnimationsWhile(() => updateTasksAndPlaceholder(updates));
    }
  }

  return <div>
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={tasksAndPlaceholder.map(i => i._id)}
        strategy={verticalListSortingStrategy}
      >
        <ol ref={unscheduledUnplannedRef} style={{ listStyle: 'none', padding: 0 }}>
          {tasksAndPlaceholder.map((t) =>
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
