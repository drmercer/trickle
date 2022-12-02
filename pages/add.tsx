import { useRouter } from "next/router"
import { useEffect, useState } from "react";
import { AddByGrantResult } from "../convex/task/addByGrant";
import { Alerts } from "../src/components/Alerts";
import { useTaskAddByGrant } from "../src/db/hooks/task";
import { useAlerts } from "../src/hooks/alerts";

export default function AddTaskPage() {
  const router = useRouter();
  const addTask = useTaskAddByGrant();
  const grantKey = String(router.query.grant || '');

  useEffect(() => {
    if (!grantKey) {
      router.replace('/');
    }
  }, [grantKey, router]);

  const [newTaskText, setNewTaskText] = useState('');
  const [saving, setSaving] = useState(false);
  const [alerts, showAlert] = useAlerts();

  async function submit() {
    const text = newTaskText.trim();
    if (!text.trim()) {
      showAlert('Task text cannot be empty', 'error');
      return;
    }
    try {
      setNewTaskText('');
      setSaving(true);
      const result = await addTask({
        grantKey,
        text,
        urgentAt: null, // TODO
      });
      if (result === AddByGrantResult.Success) {
        showAlert('Task added!', 'success');
      } else if (result === AddByGrantResult.InvalidGrantKey) {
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
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
        />
      </label>
    </p>
    <p>
      <button onClick={submit} disabled={!newTaskText}>Submit</button>
      {saving && <span> Saving...</span>}
    </p>
    <Alerts alerts={alerts} />
  </div>
}
