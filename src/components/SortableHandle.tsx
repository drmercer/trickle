import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ReactNode } from "react";
import { UnstyledButton } from "./ui/UnstyledButton";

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
    {/* TODO remove opacity, it lightens the focus outline too */}
    <UnstyledButton {...attributes} {...listeners} style={{ opacity: .5, cursor: 'ns-resize' }}>
      #&nbsp;
    </UnstyledButton>
    {children}
  </div>
}
