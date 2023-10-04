import { useState } from 'react';

export function usePrefersDarkMode(): boolean {
  // TODO watch for changes
  const [darkMode] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  return darkMode;
}
