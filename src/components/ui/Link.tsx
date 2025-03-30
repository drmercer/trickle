import type { ReactNode } from 'react';
import { classList } from '../../fn/classlist';
import s from './Link.module.css';

export interface LinkProps {
  children: ReactNode;
  href: string;
  disabled?: boolean;
  target?: '_blank';
  className?: string;
}

export function Link({
  children,
  target,
  disabled,
  className,
  href,
  ...linkProps
}: LinkProps) {
  // TODO re-add aria-current props
  // https://amanexplains.com/using-aria-current-for-nav-links/

  const c = classList(disabled && s.disabled, s.link, className);

  if (disabled) {
    // See https://css-tricks.com/how-to-disable-links/
    return (
      <a className={c} aria-disabled="true">
        {children}
      </a>
    );
  } else if (!target) {
    return (
      <a className={c} href={href} {...linkProps}>
        {children}
      </a>
    );
  } else {
    return (
      <a className={c} href={String(href)} target={target} rel="noreferrer">
        {children}
      </a>
    );
  }
}
