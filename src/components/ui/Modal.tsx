import { BareModal, type BareModalProps } from './BareModal';

export interface ModalProps extends BareModalProps {
  /** Fired when the user clicks outside the modal or presses 'Esc' */
  onEscape?: () => void;
}

export function Modal({ children, onEscape, ...rest }: ModalProps) {
  return (
    <BareModal {...rest} onEscape={onEscape}>
      {children}
    </BareModal>
  );
}
