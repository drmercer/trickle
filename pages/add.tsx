import { useRouter } from "next/router"
import { useState } from "react";
import { AddByGrantResult } from "../convex/task/addByGrant";
import { Alerts } from "../src/components/Alerts";
import { useTaskAddByGrant } from "../src/db/hooks/task";
import { useAlerts } from "../src/hooks/alerts";
import { parseUserDate } from "../src/utils/userdate";

export default function AddTaskPage() {
  const router = useRouter();
  const addTask = useTaskAddByGrant();
  const grantKey = String(router.query.grant || '');

  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskUrgentAt, setNewTaskUrgentAt] = useState('');
  const [saving, setSaving] = useState(false);
  const [alerts, showAlert] = useAlerts();

  async function submit() {
    const text = newTaskText.trim();
    if (!text.trim()) {
      showAlert('Task text cannot be empty', 'error');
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
      const result = await addTask({
        grantKey,
        text,
        urgentAt,
      });
      if (result === AddByGrantResult.Success) {
        showAlert('Task added!', 'success');
      } else if (result === AddByGrantResult.InvalidGrantKey) {
        console.error('Invalid grant key');
        showAlert('Failed to add task :(', 'error');
        setNewTaskText(text);
      }
    } catch (err) {
      setNewTaskText(text);
      console.error('Failed to add task', err);
      showAlert('Failed to add task :(', 'error');
    } finally {
      setSaving(false);
    }
  }

  return <div>
    <h1>
      Add a task
    </h1>
    <p>
      <label>
        Task text:
        {' '}
        <input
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
        <input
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
      <button onClick={submit} disabled={!newTaskText || saving}>
        {saving ? 'Saving...' : 'Submit'}
      </button>
    </p>
    <Alerts alerts={alerts} />
  </div>
}
