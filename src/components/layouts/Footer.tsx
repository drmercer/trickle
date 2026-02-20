import { useModal } from '../providers/ModalProvider';
import { Button } from '../ui/Button';

export function Footer({ canAdd }: { canAdd: boolean }) {
  const { openModal } = useModal();

  if (!canAdd) {
    return null;
  }

  return (
    <footer>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem' }}>
        <Button onClick={openModal}>Add Task</Button>
      </div>
    </footer>
  );
}
