import type { ReactNode } from 'react';

export interface LinkProps {
  children: ReactNode;
  href: string;
  disabled?: boolean;
  target?: '_blank';
  ariaLabel?: string;
}

export function Link({
  children,
  target,
  disabled,
  href,
  ariaLabel,
}: LinkProps) {
  // TODO re-add aria-current props
  // https://amanexplains.com/using-aria-current-for-nav-links/

  if (disabled) {
    // See https://css-tricks.com/how-to-disable-links/
    return (
      <a aria-disabled="true" aria-label={ariaLabel}>
        {children}
      </a>
    );
  } else {
    return (
      <a href={href} target={target} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
}
