import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ReactNode } from "react";

export interface SortableHandleProps {
  id: string
  children: ReactNode
}

export function SortableHandle({ id, children }: SortableHandleProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    display: 'flex',
  };

  return <div ref={setNodeRef} style={style}>
    <a {...attributes} {...listeners} style={{ fontSize: '1.2rem', opacity: .5, cursor: 'ns-resize' }}>
      #&nbsp;
    </a>
    {children}
  </div>
}
