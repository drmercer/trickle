import React, { useState } from 'react';
import { useExtensions } from '../../db/hooks/extensions';
import { Modal } from '../ui/Modal';

interface ExtensionsProviderProps {
  children: React.ReactNode;
}

export function ExtensionsProvider({ children }: ExtensionsProviderProps) {
  const extensions = useExtensions();
  const [openStates, setOpenStates] = useState<Record<string, boolean>>({});

  const handleClose = (extensionId: string) => {
    setOpenStates((prev) => ({ ...prev, [extensionId]: false }));
  };

  return (
    <>
      {children}
      {extensions?.map((ext) => (
        <Modal
          key={ext._id}
          open={openStates[ext._id] || false}
          onEscape={() => handleClose(ext._id)}
        >
          <iframe
            src={ext.url}
            style={{ width: '100%', height: '100%', border: 'none' }}
            title={`Extension ${ext._id}`}
          />
        </Modal>
      ))}
    </>
  );
}
