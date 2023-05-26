import { ReactNode } from "react"
import { UnstyledButton } from "./UnstyledButton"
import s from './Link.module.css';

export interface LinkButtonProps {
  children: ReactNode
  onClick: () => void
}

export function LinkButton({ children }: LinkButtonProps) {
  return <UnstyledButton className={s.link}>
    {children}
  </UnstyledButton>
}
