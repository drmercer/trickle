import type { ReactNode } from 'react';
import { classList } from '../../fn/classlist';
import s from './Link.module.css';

export interface LinkProps {
  children: ReactNode;
  href: string;
  disabled?: boolean;
  target?: '_blank';
  className?: string;
  ariaLabel?: string;
}

export function Link({
  children,
  target,
  disabled,
  className,
  href,
  ariaLabel,
}: LinkProps) {
  // TODO re-add aria-current props
  // https://amanexplains.com/using-aria-current-for-nav-links/

  const c = classList(disabled && s.disabled, s.link, className);

  if (disabled) {
    // See https://css-tricks.com/how-to-disable-links/
    return (
      <a className={c} aria-disabled="true" aria-label={ariaLabel}>
        {children}
      </a>
    );
  } else {
    return (
      <a className={c} href={href} target={target} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
}
