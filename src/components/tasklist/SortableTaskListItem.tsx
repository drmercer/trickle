import { TaskListItem, type TaskListItemProps } from './TaskListItem';
import { SortableListItem } from './SortableListItem';

export function SortableTaskListItem(
  props: Omit<TaskListItemProps, 'dragHandle'>,
) {
  return (
    <SortableListItem id={props.task._id}>
      {(dragHandle) => <TaskListItem {...props} dragHandle={dragHandle} />}
    </SortableListItem>
  );
}
