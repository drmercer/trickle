import { ReactNode } from 'react';
import s from './StandardLayout.module.css';

export interface StandardLayoutProps {
  children: ReactNode
  className?: string
}

export function StandardLayout({ children, className = '' }: StandardLayoutProps) {
  return <div className={s.page + ' ' + className}>
    {children}
  </div>
}
