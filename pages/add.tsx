import { useRouter } from "next/router"
import { useState } from "react";
import { StandardLayout } from "../src/components/layouts/StandardLayout";
import { useShowAlert } from "../src/components/providers/AlertsProvider";
import { Button } from "../src/components/ui/Button";
import { Input } from "../src/components/ui/Input";
import { useTaskAdd } from "../src/db/hooks/task";
import { parseUserDate } from "../src/utils/userdate";

export default function AddTaskPage() {
  const router = useRouter();
  const addTask = useTaskAdd();
  const grantKey = String(router.query.grant || '');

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
          urgentAt,
        },
        { grantKey },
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

  return <StandardLayout>
    <h1>
      Add a task
    </h1>
    <p>
      <label>
        Task text:
        {' '}
        <Input
          type="text"
          value={newTaskText}
          onInput={e => setNewTaskText(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
        />
      </label>
    </p>
    <p>
      <label>
        Urgent at (optional):
        {' '}
        <Input
          type="text"
          value={newTaskUrgentAt}
          onInput={e => setNewTaskUrgentAt(e.currentTarget.value)}
          placeholder='Example: "1pm"'
          onKeyDown={(e) => {
            if (e.key === "Enter") {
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
}
