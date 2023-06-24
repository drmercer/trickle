import { ReactNode, useEffect } from 'react';
import s from './DarkModeProvider.module.css';

export interface DarkModeProviderProps {
  children: ReactNode
}

/**
 * This component doesn't actually *provide* anything, it just sets CSS variables according to the device theme
 */
export function DarkModeProvider({ children }: DarkModeProviderProps) {
  useEffect(() => {
    document.documentElement.classList.add(s.DarkModeProvider);
    return () => {
      document.documentElement.classList.remove(s.DarkModeProvider);
    }
  }, []);
  return <>
    {children}
  </>
}
