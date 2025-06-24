import type { ReactNode } from 'react';
import type { NewTask } from '../../types/task';
import { NewTaskInput } from '../newtask/NewTaskInput';
import { Card } from '../ui/Card';

export interface NewTaskPlaceholderItemProps {
  dragHandle: ReactNode;
  addTask: (
    newTask: Omit<NewTask, 'displayOrder' | 'projectId'>,
  ) => Promise<unknown>;
}

export function NewTaskPlaceholderItem({
  dragHandle,
  addTask,
}: NewTaskPlaceholderItemProps) {
  return (
    <Card>
      <div>
        <NewTaskInput addTask={addTask} filled />
        <div>{dragHandle}</div>
      </div>
    </Card>
  );
}
