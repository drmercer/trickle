import { BareModal, BareModalProps } from './BareModal';
import { Card } from './Card';
import s from './Modal.module.css';

export interface ModalProps extends BareModalProps {
  /** Fired when the user clicks outside the modal or presses 'Esc' */
  onEscape?: () => void;
}

export function Modal({ children, onEscape, ...rest }: ModalProps) {
  return (
    <BareModal {...rest} className={s.modal} onEscape={onEscape}>
      <Card maxWidth={null}>{children}</Card>
    </BareModal>
  );
}
