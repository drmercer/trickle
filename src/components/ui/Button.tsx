import { ReactNode } from 'react';
import SlButton from '@shoelace-style/shoelace/dist/react/button/index';

export interface ButtonProps {
  compact?: boolean;
  primary?: boolean;
  circle?: boolean;
  onClick?: () => void;
  // native button attributes:
  className?: string;
  type?: 'button' | 'reset' | 'submit';
  children?: ReactNode;
}

export function Button({
  compact,
  children,
  primary,
  circle,
  ...props
}: ButtonProps) {
  return (
    <SlButton
      variant={primary ? 'primary' : 'default'}
      circle={circle}
      size={compact ? 'small' : 'medium'}
      {...props}
    >
      {children}
    </SlButton>
  );
}
