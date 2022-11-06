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
    <a {...attributes} {...listeners} style={{ fontSize: '1.2rem', opacity: .5, cursor: 'ns-resize' }}># </a>
    {index === 0 && <strong>Current:&nbsp;</strong>}
    {index === 1 && <strong>Up next:&nbsp;</strong>}
    {!task.displayOrder && <strong>Unprioritized:&nbsp;</strong>}
    <span style={{ textDecoration: task.complete ? 'line-through' : '' }}>
      {`${task.text}`}
    </span>
    &nbsp;
    <button onClick={() => updateTask({ complete: !task.complete })}>Complete</button>
    {index === 0 && <button onClick={() => updateTaskIndex(1)}>Postpone</button>}
    {index > 1 && <button onClick={() => updateTaskIndex(1)}>Do next</button>}
  </li>
}
