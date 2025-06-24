import { BareModal, type BareModalProps } from './BareModal';
import { Card } from './Card';

export interface ModalProps extends BareModalProps {
  /** Fired when the user clicks outside the modal or presses 'Esc' */
  onEscape?: () => void;
}

export function Modal({ children, onEscape, ...rest }: ModalProps) {
  return (
    <BareModal {...rest} onEscape={onEscape}>
      <Card>{children}</Card>
    </BareModal>
  );
}
