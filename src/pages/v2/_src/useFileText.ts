import { useCallback, useEffect, useRef, useState } from 'react';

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

  const writeText = useCallback(
    async (content: string) => {
      if (!handle) return;
      const formatted = formatter(content, formatterState.current);
      await navigator.locks.request('writing-to-disk', async () => {
        const writable = await handle.createWritable();
        await writable.write(formatted);
        await writable.close();
      });
    },
    [handle, formatter],
  );

  const loadText = useCallback(async () => {
    try {
      if (!handle) return undefined;
      if (enable === false) return undefined;

      const file = await handle.getFile();
      const text = await file.text();

      const formatted = formatter(text, formatterState.current);

      setText(formatted);
      if (formatted !== text) {
        // If the formatter changed the content, write it back to the file
        await writeText(formatted);
      }
    } catch (err) {
      console.error('Error reading file:', err);
      setError(
        err instanceof Error ? err.message : 'An unknown error occurred',
      );
    }
  }, [handle, formatter, enable, writeText]);

  useEffect(() => {
    if (!handle) return;
    if (enable === false) return;

    function load() {
      loadText().catch(console.error);
    }

    // setup watching with FileSystemObserver if available, otherwise fallback to polling
    let timer: number | undefined;
    let observer: any;

    if ('FileSystemObserver' in window) {
      // @ts-expect-error - Experimental API
      observer = new FileSystemObserver(() => {
        load();
      });
      observer.observe(handle);
    } else {
      // Fallback to polling
      timer = window.setInterval(() => load(), 1000);
    }

    return () => {
      if (observer) observer.disconnect();
      if (timer) window.clearInterval(timer);
    };
  }, [handle, formatter, enable, loadText]);

  return { text, error, writeText };
}
