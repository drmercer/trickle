import type { ReactNode } from 'react';
import { UnstyledButton } from './UnstyledButton';
import s from './Link.module.css';

export interface LinkButtonProps {
  children: ReactNode;
  onClick: () => void;
}

export function LinkButton({ children, onClick }: LinkButtonProps) {
  return (
    <UnstyledButton className={s.link} onClick={onClick}>
      {children}
    </UnstyledButton>
  );
}
