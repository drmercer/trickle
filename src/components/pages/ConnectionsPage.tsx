import { useState } from 'react';
import {
  useConnectionAdd,
  useConnectionRevoke,
  useConnectionsList,
} from '../../db/hooks/connection';
import { StandardLayout } from '../layouts/StandardLayout';
import { Link } from '../ui/Link';
import { useShowAlert } from '../providers/AlertsProvider';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  ApiConnection,
  IcalConnection,
  isApiConnection,
  isIcalConnection,
} from '../../types/connection';
import { useAction } from 'convex/react';
import { api } from '../../../convex/_generated/api';

async function copyToClipboard(id: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(id);
    return true;
  } catch (err) {
    console.warn('Failed to copy to clipboard.', err);
    return false;
  }
}

export function ConnectionsPage() {
  const connections = useConnectionsList();
  const addNewConnection = useConnectionAdd();
  const revokeConnection = useConnectionRevoke();
  const importIcal = useAction(api.connection.ical.import.default);

  const [newConnectionName, setNewConnectionName] = useState('');
  const [icalUrl, setIcalUrl] = useState('');
  const showAlert = useShowAlert();

  async function copyKey(c: ApiConnection) {
    const success = await copyToClipboard(c.typeDetails.apiKey);
    showAlert(
      success
        ? `Copied API key '${c.name}' to clipboard`
        : 'Failed to copy to clipboard :(',
      success ? 'success' : 'error',
    );
  }

  async function importTasks(c: IcalConnection) {
    const number = await importIcal({ connectionId: c._id });
    showAlert(`Imported ${number} tasks`, 'success');
  }

  return (
    <StandardLayout>
      <p>
        Anyone with an <strong>API key</strong> can use it to access your plan.
      </p>
      {!connections && <p>Loading...</p>}
      {connections && !connections.length && <p>No connections yet!</p>}
      <ul>
        {connections?.map((c) => (
          <li key={c._id}>
            <Button onClick={() => revokeConnection(c._id)}>Revoke</Button>
            {` "${c.name}" `}
            {isApiConnection(c) ? (
              <>
                <Button onClick={() => copyKey(c)}>Copy key</Button>{' '}
                <Link href={`/add?key=${c.typeDetails.apiKey}`}>
                  {'"Add task" view'}
                </Link>
              </>
            ) : null}
            {isIcalConnection(c) && (
              <>
                <Button onClick={() => importTasks(c)}>Import next 24h</Button>
              </>
            )}
          </li>
        ))}
      </ul>
      <p>
        <label>
          Connection name:{' '}
          <Input
            defaultValue={newConnectionName}
            onChange={(e) => setNewConnectionName(e.currentTarget.value)}
          />
        </label>
      </p>
      <p>
        <Button
          onClick={() =>
            addNewConnection({
              name: newConnectionName,
              typeDetails: {
                type: 'api',
              },
            })
          }
        >
          Add API key
        </Button>
      </p>
      <p>
        <label>
          iCal URL:{' '}
          <Input
            defaultValue={icalUrl}
            onChange={(e) => setIcalUrl(e.currentTarget.value)}
          />
        </label>
        <Button
          onClick={() =>
            addNewConnection({
              name: newConnectionName,
              typeDetails: {
                type: 'ical',
                url: icalUrl,
              },
            })
          }
        >
          Add iCal connection
        </Button>
      </p>
    </StandardLayout>
  );
}
