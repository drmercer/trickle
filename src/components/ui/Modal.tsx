import { ReactElement, useEffect, useRef } from "react";

export interface ModalProps {
  open?: boolean
  children?: ReactElement | ReactElement[]
}

export function Modal({ open = true, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open) {
      dialog?.showModal();
    }
    return () => dialog?.close();
  }, [open])

  return <dialog ref={ref}>
    {children}
  </ dialog>
}
