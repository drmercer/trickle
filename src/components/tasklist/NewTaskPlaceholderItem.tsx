import { ReactNode } from 'react';
import s from './NewTaskPlaceholderItem.module.css';
import { NewTask } from '../../types/task';
import { NewTaskInput } from '../newtask/NewTaskInput';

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
    <div className={s.NewTaskPlaceholderItem}>
      <NewTaskInput className={s.input} addTask={addTask} />
      <div className={s.handle}>{dragHandle}</div>
    </div>
  );
}
