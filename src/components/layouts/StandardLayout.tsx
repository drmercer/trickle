import type { ReactNode } from 'react';
import s from './StandardLayout.module.css';

export interface StandardLayoutProps {
  header?: ReactNode;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

export function StandardLayout({
  header,
  children,
  className = '',
  innerClassName = '',
}: StandardLayoutProps) {
  return (
    <div className={s.page + ' ' + className}>
      {header}
      <div className={s.inner + ' ' + innerClassName}>{children}</div>
    </div>
  );
}
