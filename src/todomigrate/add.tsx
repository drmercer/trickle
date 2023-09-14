import { useState } from 'react';
import { StandardLayout } from '../components/layouts/StandardLayout';
import { useShowAlert } from '../components/providers/AlertsProvider';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useTaskAdd } from '../db/hooks/task';
import { parseUserDate } from '../utils/userdate';
import s from './add.module.css';

export default function AddTaskPage() {
  const addTask = useTaskAdd();
  const apiKey =
    (!!globalThis.window &&
      new URL(window.location.href).searchParams.get('key')) ||
    '';

  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskUrgentAt, setNewTaskUrgentAt] = useState('');
  const [saving, setSaving] = useState(false);
  const showAlert = useShowAlert();

  async function submit() {
    const text = newTaskText.trim();
    if (!text.trim()) {
      showAlert('Activity text cannot be empty', 'error');
      return;
    }
    const urgentAt = parseUserDate(newTaskUrgentAt || '')?.getTime() || null;
    if (!urgentAt && !!newTaskUrgentAt) {
      showAlert(`Cannot understand time "${newTaskUrgentAt}"`);
      return;
    }
    try {
      setNewTaskText('');
      setNewTaskUrgentAt('');
      setSaving(true);
      await addTask(
        {
          text,
          urgent: urgentAt
            ? {
                at: urgentAt,
              }
            : undefined,
        },
        { apiKey },
      );
      showAlert('Activity added!', 'success');
    } catch (err) {
      setNewTaskText(text);
      console.error('Failed to add activity', err);
      showAlert('Failed to add activity :(', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <StandardLayout>
      <h1>Add a task</h1>
      <p>
        <label>
          Task text:{' '}
          <Input
            type="text"
            className={s.input}
            value={newTaskText}
            onInput={(e) => setNewTaskText(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              }
            }}
          />
        </label>
      </p>
      <p>
        <label>
          Urgent at (optional):{' '}
          <Input
            type="text"
            className={s.input}
            value={newTaskUrgentAt}
            onInput={(e) => setNewTaskUrgentAt(e.currentTarget.value)}
            placeholder='Example: "1pm"'
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              }
            }}
          />
        </label>
      </p>
      <p>
        <Button onClick={submit} disabled={!newTaskText || saving}>
          {saving ? 'Saving...' : 'Submit'}
        </Button>
      </p>
    </StandardLayout>
  );
}
