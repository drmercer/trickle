import type { ReactNode } from 'react';
import s from './NewTaskPlaceholderItem.module.css';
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
      <div className={s.NewTaskPlaceholderItem}>
        <NewTaskInput className={s.input} addTask={addTask} filled />
        <div className={s.handle}>{dragHandle}</div>
      </div>
    </Card>
  );
}
