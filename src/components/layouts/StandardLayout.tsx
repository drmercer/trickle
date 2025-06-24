import type { ReactNode } from 'react';

export interface StandardLayoutProps {
  header?: ReactNode;
  children: ReactNode;
}

export function StandardLayout({ header, children }: StandardLayoutProps) {
  return (
    <div>
      {header}
      <div>{children}</div>
    </div>
  );
}
