import { Task } from "../types/task";
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities'
import { ReactNode } from "react";

export interface TaskListItemProps {
  task: Task
  children: ReactNode
}

export function TaskListItem({ task, children }: TaskListItemProps) {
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

  console.log(listeners);

  return <li ref={setNodeRef} style={style}>
    <span {...attributes} {...listeners}>Drag me!</span>
    {children}
  </li>
}
