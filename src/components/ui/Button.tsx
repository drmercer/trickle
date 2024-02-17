import { ReactNode } from 'react';
import SlButton from '@shoelace-style/shoelace/dist/react/button/index';

export interface ButtonProps {
  children?: ReactNode;
  className?: string;
  compact?: boolean;
  primary?: boolean;
  onClick?: () => void;
}

export function Button({ compact, children, primary, ...props }: ButtonProps) {
  return (
    <SlButton
      variant={primary ? 'primary' : 'default'}
      size={compact ? 'small' : 'medium'}
      {...props}
    >
      {children}
    </SlButton>
  );
}
