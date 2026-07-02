import { useCallback, useEffect, useRef, useState } from 'react';

const LOCK_NAME = 'file-io';

export interface UseFileTextArgs {
  handle: FileSystemFileHandle | undefined;
  /**
   * Whether to try to read the file.
   * @default true
   */
  enable?: boolean;
  /**
   * A formatter function that takes the file content and returns a formatted string.
   */
  formatter: <T extends object>(content: string, state: Partial<T>) => string;
}

export function useFileText(args: UseFileTextArgs) {
  const { handle, enable = true, formatter } = args;
  const [text, setText] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const formatterState = useRef({});

  /** Writes text that has already been formatted to the file, WITHOUT locking */
  const _writeFormattedTextUNSAFE = useCallback(
    async (formatted: string) => {
      if (!handle) return;
      const writable = await handle.createWritable();
      await writable.write(formatted);
      await writable.close();
    },
    [handle],
  );

  /** Writes text to the file after formatting it */
  const writeText = useCallback(
    async (content: string) => {
      if (!handle) return;
      const formatted = formatter(content, formatterState.current);
      await navigator.locks.request(LOCK_NAME, async () => {
        await _writeFormattedTextUNSAFE(formatted);
      });
    },
    [handle, formatter, _writeFormattedTextUNSAFE],
  );

  useEffect(() => {
    if (!handle) return;
    if (enable === false) return;

    async function loadText() {
      try {
        await navigator.locks.request(LOCK_NAME, async () => {
          if (!handle) return undefined;
          if (enable === false) return undefined;
          console.log('Loading text from file', { handle });

          const file = await handle.getFile();
          const text = await file.text();

          const formatted = formatter(text, formatterState.current);

          console.log('Loaded text from file', { text, formatted });

          setText(formatted);
          if (formatted !== text) {
            // If the formatter changed the content, write it back to the file
            await _writeFormattedTextUNSAFE(formatted);
            console.log('Wrote formatted text back to file', { formatted });
          }
        });
      } catch (err) {
        console.error('Error reading file:', err);
        setError(
          err instanceof Error ? err.message : 'An unknown error occurred',
        );
      }
    }

    // initial load of file
    loadText();

    // setup watching with FileSystemObserver if available, otherwise fallback to polling
    let timer: number | undefined;
    let observer: any;

    if ('FileSystemObserver' in window) {
      console.log('Using FileSystemObserver to watch file changes');
      // @ts-expect-error - Experimental API
      observer = new FileSystemObserver(loadText);
      observer.observe(handle);
    } else {
      // Fallback to polling
      console.log('Using polling to watch file changes');
      timer = window.setInterval(loadText, 1000);
    }

    return () => {
      if (observer) observer.disconnect();
      if (timer) window.clearInterval(timer);
    };
  }, [handle, formatter, enable, _writeFormattedTextUNSAFE]);

  return { text, error, writeText };
}
