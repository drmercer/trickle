import { ReactNode, useEffect } from 'react';
import s from './DarkModeProvider.module.css';

export interface DarkModeProviderProps {
  children: ReactNode;
}

/**
 * This component doesn't actually *provide* anything, it just sets CSS variables according to the device theme
 */
export function DarkModeProvider({ children }: DarkModeProviderProps) {
  useEffect(() => {
    document.documentElement.classList.add(s.DarkModeProvider);

    // Also set data-is-brave here for Brave-specific styling workarounds...
    // https://github.com/brave/brave-browser/issues/10165#issuecomment-641128278
    if ('brave' in navigator) {
      (
        document.documentElement.parentElement ?? document.documentElement
      ).setAttribute('data-is-brave', 'true');
    }

    return () => {
      document.documentElement.classList.remove(s.DarkModeProvider);
    };
  }, []);
  return <>{children}</>;
}
