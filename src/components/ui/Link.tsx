import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import { ReactNode } from 'react';
import { classList } from '../../fn/classlist';
import s from './Link.module.css';

export interface LinkProps extends NextLinkProps {
  children: ReactNode
  disabled?: boolean
  target?: '_blank'
  className?: string
}

export function Link({ children, target, disabled, className, ...linkProps }: LinkProps) {
  const c = classList(
    disabled && s.disabled,
    s.link,
    className,
  );

  if (disabled) {
    // See https://css-tricks.com/how-to-disable-links/
    return <a className={c} aria-disabled="true">{children}</a>
  } else if (!target) {
    return <NextLink className={c} {...linkProps}>{children}</NextLink>
  } else {
    return <a className={c} href={String(linkProps.href)} target={target} rel="noreferrer">{children}</a>
  }
}
