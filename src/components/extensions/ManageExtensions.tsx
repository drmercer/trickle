import React, { useState } from 'react';
import { useConfiguredExtensionList } from '../../db/hooks/extensions';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function ManageExtensions() {
  const extensions = useConfiguredExtensionList();
  const addExtension = useMutation(api.extensions.add);
  const removeExtension = useMutation(api.extensions.remove);
  const [newExtensionUrl, setNewExtensionUrl] = useState('');

  const handleAddExtension = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newExtensionUrl.trim()) {
      alert('Please enter a valid URL.');
      return;
    }
    try {
      await addExtension({ url: newExtensionUrl });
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
        <Button type="submit">Add Extension</Button>
      </form>
      <h3>Installed Extensions:</h3>
      {extensions === undefined ? (
        <p>Loading extensions...</p>
      ) : extensions.length === 0 ? (
        <p>No extensions installed.</p>
      ) : (
        <ul>
          {extensions.map((ext) => (
            <li key={ext._id} className="t-card">
              <span>{ext.url}</span>
              <Button
                onClick={async () => {
                  try {
                    await removeExtension({ id: ext._id });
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
