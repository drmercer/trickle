import type { ReactNode } from 'react';
import { UnstyledButton } from './UnstyledButton';

export interface LinkButtonProps {
  children: ReactNode;
  onClick: () => void;
}

export function LinkButton({ children, onClick }: LinkButtonProps) {
  return <UnstyledButton onClick={onClick}>{children}</UnstyledButton>;
}
