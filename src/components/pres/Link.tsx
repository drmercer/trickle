import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import { ReactNode } from 'react';
import s from './Link.module.css';

export interface LinkProps extends NextLinkProps {
  children: ReactNode
}

export function Link({ children, ...linkProps }: LinkProps) {
  return <NextLink className={s.link} {...linkProps}>{children}</NextLink>
}
