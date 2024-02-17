import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { UnstyledButton } from '../ui/UnstyledButton';
import s from './SortableListItem.module.css';
import { ReactNode } from 'react';
import { UniqueIdentifier } from '@dnd-kit/core';
import SlIcon from '@shoelace-style/shoelace/dist/react/icon/index';

export interface SortableListItemProps {
  id: UniqueIdentifier;
  children: (dragHandle: ReactNode) => ReactNode;
}

export function SortableListItem({ children, id }: SortableListItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style = {
    // We use CSS.Translate instead of CSS.Transform because we don't want any scaling
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children(
        <UnstyledButton {...attributes} {...listeners} className={s.dragHandle}>
          <SlIcon name="grip-vertical"></SlIcon>
        </UnstyledButton>,
      )}
    </div>
  );
}
