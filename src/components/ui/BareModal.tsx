import { type ReactElement, useEffect, useRef } from 'react';
import s from './BareModal.module.css';
import { AlertsProvider } from '../providers/AlertsProvider';

export interface BareModalProps {
  open: boolean;
  children?: ReactElement | ReactElement[];
  className?: string;
  /** Fired when the user clicks outside the modal or presses 'Esc' */
  onEscape?: () => void;
}

/**
 * A completely unstyled modal - no backdrop, no background or border, etc.
 *
 * Don't use this by itself!
 */
export function BareModal({
  open = true,
  children,
  className = '',
  onEscape,
}: BareModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open) {
      dialog?.showModal();
    }
    return () => dialog?.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`${s.baremodal} ${className}`}
      onClick={
        onEscape &&
        ((e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          ) {
            onEscape();
          }
        })
      }
      onKeyDown={(e) => {
        if (e.key === 'Escape' && onEscape) {
          onEscape();
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      <AlertsProvider>{children}</AlertsProvider>
    </dialog>
  );
}
