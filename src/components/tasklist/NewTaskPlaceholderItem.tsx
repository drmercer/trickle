import { ReactNode, useState } from "react";
import { Input } from "../ui/Input";
import s from './NewTaskPlaceholderItem.module.css';
import { NewTask } from "../../types/task";
import { parseUserDate } from "../../utils/userdate";
import { ProjectId } from "../../types/project";
import { useShowAlert } from "../providers/AlertsProvider";

export interface NewTaskPlaceholderItemProps {
  dragHandle: ReactNode
  addTask: (newTask: Omit<NewTask, 'displayOrder'>) => void
  projectId: ProjectId | null
}

export function NewTaskPlaceholderItem({ dragHandle, addTask, projectId }: NewTaskPlaceholderItemProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const showAlert = useShowAlert();

  async function submit(): Promise<boolean> {
    const text = newTaskText;
    if (text === 'throw an error please') {
      throw new Error('test error because user said to');
    }
    if (!text) {
      // Do nothing because no text
      return true;
    }
    try {
      if (text === 'fail please') {
        throw new Error('test failure because user said to');
      }
      setNewTaskText('');
      const urgentAt = parseUserDate(text)
      await addTask({
        text,
        urgentAt: urgentAt?.getTime() ?? null,
        projectId,
      });
      showAlert(`Added activity`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      showAlert(`Failed to add activity. (${(e as any)?.message})`, 'error');
      setNewTaskText(text);
      return false;
    }
  }

  return <div className={s.NewTaskPlaceholderItem}>
    <Input
      className={s.input}
      type="text"
      // These two are intended to disable Brave for Android's password autofill bar
      name="activityname"
      autoComplete="off"
      enterKeyHint="done"
      value={newTaskText}
      onInput={e => setNewTaskText(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submit();
          e.currentTarget.focus();
        }
      }}
    />
    {dragHandle}
  </div>
}
