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
import { useTaskStore } from '../../db/hooks/taskstore';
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
                {ext.record.manifest?.externalEvents && (
                  <Button onClick={() => setSelectedExtensionId(ext.record._id)}>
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

interface ConfigureRulesProps {
  extension: ValidExtension;
  onDone: () => void;
}

function ConfigureRules({ extension, onDone }: ConfigureRulesProps) {
  const taskStore = useTaskStore();
  const updateRules = useMutation(api.extensions.updateRules);
  const [rules, setRules] = useState(extension.externalEventRules || []);

  const handleSave = async (newRules: typeof rules) => {
    setRules(newRules);
    try {
      await updateRules({ id: extension._id, rules: newRules });
    } catch (err) {
      console.error('Failed to update rules:', err);
    }
  };

  const addRule = () => {
    handleSave([
      ...rules,
      {
        regex: '',
        output: '',
        projectId: null,
        priority: 'plater',
      },
    ]);
  };

  const deleteRule = (index: number) => {
    handleSave(rules.filter((_, i) => i !== index));
  };

  const moveRule = (index: number, direction: -1 | 1) => {
    const newRules = [...rules];
    const temp = newRules[index];
    newRules[index] = newRules[index + direction];
    newRules[index + direction] = temp;
    handleSave(newRules);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2>Configure rules for {extension.manifest?.title || extension.url.url}</h2>
        <Button onClick={onDone}>Done</Button>
      </div>

      {extension.manifest?.externalEvents?.examples && (
        <>
          <h3>Example events:</h3>
          <ul>
            {extension.manifest.externalEvents.examples.map((example: string, i: number) => (
              <li key={i}>{example}</li>
            ))}
          </ul>
        </>
      )}

      <h3>Rules:</h3>
      {rules.map((rule, index) => (
        <div key={index} className="t-card" style={{ marginBottom: '1rem', padding: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Input
              placeholder="Regex"
              value={rule.regex}
              onInput={(v) => {
                const newRules = [...rules];
                newRules[index] = { ...rule, regex: v };
                handleSave(newRules);
              }}
            />
            <Input
              placeholder="Output template (e.g. \0)"
              value={rule.output}
              onInput={(v) => {
                const newRules = [...rules];
                newRules[index] = { ...rule, output: v };
                handleSave(newRules);
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <select
              value={rule.projectId || ''}
              onChange={(e) => {
                const newRules = [...rules];
                newRules[index] = { ...rule, projectId: (e.target.value || null) as ProjectId | null };
                handleSave(newRules);
              }}
            >
              <option value="">My Day</option>
              {taskStore.projects.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
            <select
              value={rule.priority}
              onChange={(e) => {
                const newRules = [...rules];
                newRules[index] = { ...rule, priority: e.target.value };
                handleSave(newRules);
              }}
            >
              <option value="next">Do next</option>
              <option value="pnext">Sort next</option>
              <option value="plater">Sort later</option>
              <option value="later">Do later</option>
            </select>
            <Button onClick={() => deleteRule(index)}>Delete</Button>
            <Button disabled={index === 0} onClick={() => moveRule(index, -1)}>↑</Button>
            <Button disabled={index === rules.length - 1} onClick={() => moveRule(index, 1)}>↓</Button>
          </div>
        </div>
      ))}
      <Button onClick={addRule}>Add rule</Button>
    </div>
  );
}
