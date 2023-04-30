import { BareModal, BareModalProps } from "./BareModal";
import { Card } from "./Card";
import s from './Modal.module.css';

export interface ModalProps extends BareModalProps {

}

export function Modal({ children, ...rest }: ModalProps) {
  return <BareModal {...rest} className={s.modal}>
    <Card maxWidth={null}>
      {children}
    </Card>
  </BareModal>
}
