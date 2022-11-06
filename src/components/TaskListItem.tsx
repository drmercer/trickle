import { Task } from "../types/task";
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities'
import { useTaskUpdateFor, useTaskUpdates } from "../db/react/hooks";
import { moveTaskToIdx } from "../utils/list";
import { EmojiButton } from "./pres/EmojiButton";

export interface TaskListItemProps {
  task: Task
  list: Task[]
}

export function TaskListItem({ task, list }: TaskListItemProps) {
  const updateTasks = useTaskUpdates();
  const updateTask = useTaskUpdateFor(task);

  const index = list.indexOf(task);
  async function updateTaskIndex(newIndex: number) {
    console.log('update task index to ' + newIndex)
    await updateTasks(moveTaskToIdx(list, index, newIndex));
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: task._id.toString(),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return <li ref={setNodeRef} style={style}>
    <EmojiButton {...attributes} {...listeners}>🔀</EmojiButton>
    <EmojiButton onClick={() => updateTask({ complete: !task.complete })}>✅</EmojiButton>
    <EmojiButton onClick={() => updateTaskIndex(1)} disabled={index == 1}>🔜</EmojiButton>
    <span>
      {`${task.text} (${task.displayOrder})`}
    </span>
  </li>
}
