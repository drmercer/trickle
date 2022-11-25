import { useRouter } from "next/router";
import { useState } from "react";
import { Alerts } from "../../../../src/components/Alerts";
import { Link } from "../../../../src/components/pres/Link";
import { useGrantAdd, useGrantRevoke, useGrantsList } from "../../../../src/db/hooks/grants";
import { useAlerts } from "../../../../src/hooks/alerts";
import { Grant } from "../../../../src/types/grant";

async function copyToClipboard(id: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(id);
    return true;
  } catch (err) {
    console.warn('Failed to copy to clipboard.', err);
    return false;
  }
}

export default function GrantsIndex() {
  const router = useRouter();
  const workspaceId = String(router.query.wid);

  const grants = useGrantsList(workspaceId);
  const addNewGrant = useGrantAdd();
  const revokeGrant = useGrantRevoke();

  const [newGrantName, setNewGrantName] = useState('');
  const [alerts, showAlert] = useAlerts();

  async function addGrant() {
    await addNewGrant({
      name: newGrantName,
      workspaceId,
    });
  }

  async function copyKey(g: Grant) {
    const success = await copyToClipboard(g._id.id);
    showAlert(
      success ? `Copied key for '${g.name}' to clipboard` : 'Failed to copy to clipboard :(',
      success ? 'success' : 'error',
    )
  }

  return <div>
    <p>
      Anyone with the <strong>key</strong> of a grant can use that grant to access your workspace.
    </p>
    {!grants && <p>Loading...</p>}
    {grants && !grants.length && <p>No grants yet!</p>}
    <ul>
      {grants?.map((g) =>
        <li key={g._id.toString()}>
          {g.name + ' '}
          <button onClick={() => revokeGrant({ id: g._id, workspaceId })}>Revoke</button>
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
    <Alerts alerts={alerts} />
  </div>
}

