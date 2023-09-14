import { useEffect } from 'react';

export function useHotkey(key: string, f: () => void) {
  useEffect(() => {
    const chord = new Set(key.toLowerCase().split('+'));
    function listener(e: KeyboardEvent) {
      if (
        e.ctrlKey === chord.has('ctrl') &&
        e.altKey === chord.has('alt') &&
        e.shiftKey === chord.has('shift') &&
        chord.has(e.key.toLowerCase())
      ) {
        e.preventDefault();
        f();
      }
    }
    document.body.addEventListener('keydown', listener);
    return () => document.body.removeEventListener('keydown', listener);
  }, [key, f]);
}
