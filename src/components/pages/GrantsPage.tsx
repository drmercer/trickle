import { useState } from "react";
import { useGrantAdd, useGrantRevoke, useGrantsList } from "../../db/hooks/grants";
import { Grant } from "../../types/grant";
import { StandardLayout } from "../layouts/StandardLayout";
import { Link } from "../pres/Link";
import { useShowAlert } from "../providers/AlertsProvider";

async function copyToClipboard(id: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(id);
    return true;
  } catch (err) {
    console.warn('Failed to copy to clipboard.', err);
    return false;
  }
}

export function GrantsPage() {
  const grants = useGrantsList();
  const addNewGrant = useGrantAdd();
  const revokeGrant = useGrantRevoke();

  const [newGrantName, setNewGrantName] = useState('');
  const showAlert = useShowAlert();

  async function addGrant() {
    await addNewGrant({
      name: newGrantName,
    });
  }

  async function copyKey(g: Grant) {
    const success = await copyToClipboard(g._id.id);
    showAlert(
      success ? `Copied key for '${g.name}' to clipboard` : 'Failed to copy to clipboard :(',
      success ? 'success' : 'error',
    )
  }

  return <StandardLayout>
    <p>
      Anyone with the <strong>key</strong> of a grant can use that grant to access your plan.
    </p>
    {!grants && <p>Loading...</p>}
    {grants && !grants.length && <p>No grants yet!</p>}
    <ul>
      {grants?.map((g) =>
        <li key={g._id.toString()}>
          {g.name + ' '}
          <button onClick={() => revokeGrant({ id: g._id })}>Revoke</button>
          {' '}
          <button onClick={() => copyKey(g)}>Copy key</button>
          {' '}
          <Link href={`/add?grant=${g._id.id}`}>{'"Add task" view'}</Link>
        </li>
      )}
    </ul>
    <p>
      <label>Grant name: <input defaultValue={newGrantName} onChange={e => setNewGrantName(e.currentTarget.value)}></input></label>
    </p>
    <button onClick={addGrant}>Add grant</button>
  </StandardLayout>
}

