import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import { ReactNode } from 'react';
import s from './Link.module.css';

export interface LinkProps extends NextLinkProps {
  children: ReactNode
  target?: '_blank'
}

export function Link({ children, target, ...linkProps }: LinkProps) {
  if (!target) {
    return <NextLink className={s.link} {...linkProps}>{children}</NextLink>
  } else {
    return <a className={s.link} href={String(linkProps.href)} target={target} rel="noreferrer">{children}</a>
  }
}
