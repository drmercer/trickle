import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { sid } from "../types/task";
import { TaskListItem, TaskListItemProps } from "./TaskListItem";
import { UnstyledButton } from "./ui/UnstyledButton";
import s from './SortableTaskListItem.module.css';

export function SortableTaskListItem(props: Omit<TaskListItemProps, 'dragHandle'>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: sid(props.task),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // TODO move ref and style onto the TaskListItem itself?
  return <div ref={setNodeRef} style={style}>
    <TaskListItem {...props} dragHandle={<>
      <UnstyledButton {...attributes} {...listeners} className={s.dragHandle}>
        #
      </UnstyledButton>
    </>} />
  </div>
}
