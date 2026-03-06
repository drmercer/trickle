import type { ReactNode } from 'react';

export interface ButtonProps {
  onClick?: () => void;
  // native button attributes:
  className?: string;
  type?: 'button' | 'reset' | 'submit';
  children?: ReactNode;
  popovertarget?: string;
  disabled?: boolean;
}

export function Button({ children, ...props }: ButtonProps) {
  return <button {...props}>{children}</button>;
}
