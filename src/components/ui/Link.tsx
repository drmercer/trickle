import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import { useRouter } from 'next/router';
import { ReactNode } from 'react';
import { classList } from '../../fn/classlist';
import s from './Link.module.css';

export interface LinkProps extends NextLinkProps {
  children: ReactNode
  disabled?: boolean
  target?: '_blank'
  className?: string
}

export function Link({ children, target, disabled, className, href, ...linkProps }: LinkProps) {
  // https://amanexplains.com/using-aria-current-for-nav-links/
  const { asPath } = useRouter();
  const ariaCurrent = href === asPath ? "page" : undefined;

  const c = classList(
    disabled && s.disabled,
    s.link,
    className,
  );

  if (disabled || ariaCurrent) {
    // See https://css-tricks.com/how-to-disable-links/
    return <a className={c} aria-current={ariaCurrent} aria-disabled="true">{children}</a>
  } else if (!target) {
    return <NextLink className={c} aria-current={ariaCurrent} href={href} {...linkProps}>{children}</NextLink>
  } else {
    return <a className={c} href={String(href)} target={target} rel="noreferrer">{children}</a>
  }
}
