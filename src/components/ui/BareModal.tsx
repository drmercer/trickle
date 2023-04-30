import { ReactElement, useEffect, useRef } from "react";
import s from './BareModal.module.css';

export interface BareModalProps {
  open?: boolean
  children?: ReactElement | ReactElement[]
  className?: string
}

/**
 * A completely unstyled modal - no backdrop, no background or border, etc.
 *
 * Don't use this by itself!
 */
export function BareModal({ open = true, children, className = '' }: BareModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open) {
      dialog?.showModal();
    }
    return () => dialog?.close();
  }, [open])

  return <dialog ref={ref} className={`${s.baremodal} ${className}`}>
    {children}
  </ dialog>
}
