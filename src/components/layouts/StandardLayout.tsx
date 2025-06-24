import type { ReactNode } from 'react';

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
    <div className={' ' + className}>
      {header}
      <div className={' ' + innerClassName}>{children}</div>
    </div>
  );
}
