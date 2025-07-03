import { useState } from 'react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { ManageExtensions } from '../../extensions/ManageExtensions';

export function ManageExtensionsButton() {
  const [isManageExtensionsModalOpen, setIsManageExtensionsModalOpen] =
    useState(false);

  return (
    <>
      <Button onClick={() => setIsManageExtensionsModalOpen(true)}>
        Manage extensions
      </Button>
      <Modal
        open={isManageExtensionsModalOpen}
        onEscape={() => setIsManageExtensionsModalOpen(false)}
      >
        <ManageExtensions />
      </Modal>
    </>
  );
}
