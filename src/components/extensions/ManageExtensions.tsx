import React, { useState } from 'react';
import { useRawInvalidExtensions } from '../../db/hooks/extensions';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  useExtensions,
  type ExtensionWithState,
} from '../providers/ExtensionsProvider';
import { validateExtensionUrl } from '../../fn/extensionfns';
import { useDeviceId } from '../../hooks/auth';
import { useTaskStore } from '../../db/hooks/taskstore';
import { Priority } from '../newtask/AddTaskView';
import type { ProjectId } from '../../types/project';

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
                {ext.state.manifest.addTasks && (
                  <ExtensionSettings extension={ext} />
                )}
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

function ExtensionSettings({ extension }: { extension: ExtensionWithState }) {
  const taskStore = useTaskStore();
  const updateSettings = useMutation(api.extensions.updateSettings);

  const handleToggleEnabled = async (enabled: boolean) => {
    await updateSettings({
      id: extension.record._id,
      addTasksEnabled: enabled,
    });
  };

  const handleProjectChange = async (projectId: ProjectId | null) => {
    await updateSettings({
      id: extension.record._id,
      targetProjectId: projectId,
    });
  };

  const handlePriorityChange = async (priority: Priority) => {
    await updateSettings({
      id: extension.record._id,
      targetPriority: priority,
    });
  };

  return (
    <div
      style={{ marginTop: '1rem', padding: '0.5rem', border: '1px solid #ccc' }}
    >
      <h4>Add Tasks Settings</h4>
      <label>
        <input
          type="checkbox"
          checked={extension.record.addTasksEnabled ?? false}
          onInput={(e) =>
            handleToggleEnabled((e.target as HTMLInputElement).checked)
          }
        />
        Enable adding tasks
      </label>
      <div>
        Project:
        <select
          value={extension.record.targetProjectId ?? ''}
          onChange={(e) =>
            handleProjectChange(
              (e.currentTarget.value || null) as ProjectId | null,
            )
          }
        >
          <option value="">My day</option>
          {taskStore.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>
      <div>
        Priority:
        <select
          value={extension.record.targetPriority ?? Priority.Next}
          onChange={(e) =>
            handlePriorityChange(e.currentTarget.value as Priority)
          }
        >
          <option value={Priority.Next}>Do next</option>
          <option value={Priority.PrioritizeNext}>Sort next</option>
          <option value={Priority.PrioritizeLater}>Sort later</option>
          <option value={Priority.Later}>Do later</option>
        </select>
      </div>
    </div>
  );
}
