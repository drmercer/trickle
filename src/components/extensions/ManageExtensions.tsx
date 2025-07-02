import React, { useState } from 'react';
import { useExtensions } from '../../db/hooks/extensions';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function ManageExtensions() {
  const extensions = useExtensions();
  const addExtension = useMutation(api.extensions.add);
  const removeExtension = useMutation(api.extensions.remove);
  const [newExtensionUrl, setNewExtensionUrl] = useState('');

  const handleAddExtension = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newExtensionUrl.trim()) {
      // Basic validation: prevent empty URLs
      alert('Please enter a valid URL.');
      return;
    }
    try {
      await addExtension({ url: newExtensionUrl });
      setNewExtensionUrl(''); // Clear input field after successful addition
    } catch (error) {
      console.error('Failed to add extension:', error);
      // Display a more user-friendly error message if possible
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
          // The 'required' prop is not supported by the custom Input component.
          // Form validation should be handled by the form onSubmit or similar.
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
