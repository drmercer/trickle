import React, { useState } from 'react';
import {
  useRawInvalidExtensions,
  type ValidExtension,
} from '../../db/hooks/extensions';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useExtensions } from '../providers/ExtensionsProvider';
import { validateExtensionUrl } from '../../fn/extensionfns';
import { useDeviceId } from '../../hooks/auth';
import { ConfigureRules } from './ConfigureRules';

export function ManageExtensions() {
  const [runningExtensions] = useExtensions();
  if (runningExtensions === undefined) {
    throw new Error(
      'ManageExtensions must be used within an ExtensionsProvider',
    );
  }
  const invalidExtensions = useRawInvalidExtensions();
  const extensionsInstalled: boolean | undefined =
    invalidExtensions &&
    (invalidExtensions.length > 0 || runningExtensions.length > 0);

  const addExtension = useMutation(api.extensions.add);
  const removeExtension = useMutation(api.extensions.remove);

  const deviceId = useDeviceId();

  const [newExtensionUrl, setNewExtensionUrl] = useState('');
  const [isDeviceSpecific, setIsDeviceSpecific] = useState(false);
  const [selectedExtensionId, setSelectedExtensionId] = useState<string | null>(
    null,
  );

  const selectedExtension = runningExtensions?.find(
    (e) => e.record._id === selectedExtensionId,
  );

  const handleAddExtension = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateExtensionUrl(newExtensionUrl);
    if (!validation.valid) {
      alert(`Invalid URL: ${validation.errorMessage}`);
      return;
    }
    try {
      await addExtension({
        url: newExtensionUrl,
        deviceId: isDeviceSpecific ? deviceId : undefined,
      });
      setNewExtensionUrl('');
    } catch (error) {
      console.error('Failed to add extension:', error);
      alert(
        `Error adding extension: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  };

  if (selectedExtension) {
    return (
      <ConfigureRules
        extension={selectedExtension.record}
        onDone={() => setSelectedExtensionId(null)}
      />
    );
  }

  return (
    <div>
      <h2>Manage Extensions</h2>
      <form onSubmit={handleAddExtension}>
        <Input
          value={newExtensionUrl}
          onInput={setNewExtensionUrl}
          placeholder="Enter extension URL"
        />
        <label>
          <input
            type="checkbox"
            checked={isDeviceSpecific}
            onInput={(e) =>
              setIsDeviceSpecific((e.target as HTMLInputElement)?.checked)
            }
          />
          Device specific (only run on this device)
        </label>
        <Button type="submit">Add Extension</Button>
      </form>
      <h3>Running extensions:</h3>
      {extensionsInstalled === undefined ? (
        <p>Loading extensions...</p>
      ) : extensionsInstalled === false ? (
        <p>No extensions installed.</p>
      ) : (
        <>
          <ul>
            {runningExtensions.map((ext) => (
              <li key={ext.record._id} className="t-card">
                <span>{ext.record.url.url}</span>
                {(ext.record as any).manifest?.externalEvents && (
                  <Button
                    onClick={() => setSelectedExtensionId(ext.record._id)}
                  >
                    Configure Event Rules
                  </Button>
                )}
                <Button
                  onClick={async () => {
                    try {
                      await removeExtension({ id: ext.record._id });
                    } catch (error) {
                      console.error('Failed to remove extension:', error);
                      alert(
                        `Error removing extension: ${
                          error instanceof Error ? error.message : String(error)
                        }`,
                      );
                    }
                  }}
                >
                  Remove
                </Button>
                {ext.record.deviceId && <div>(Specific to this device)</div>}
              </li>
            ))}
          </ul>
          {invalidExtensions && invalidExtensions.length > 0 && (
            <>
              <h3>Invalid extensions</h3>
              <ul>
                {invalidExtensions.map((ext) => (
                  <li key={ext._id} className="t-card">
                    <span>{ext.url.unsafeUrl}</span>
                    <Button onClick={() => removeExtension({ id: ext._id })}>
                      Remove
                    </Button>
                    <div>{ext.url.errorMessage}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
