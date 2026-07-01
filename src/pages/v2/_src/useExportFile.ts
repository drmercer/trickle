import { useCallback } from 'react';

export function useExportFile(handle: FileSystemFileHandle | undefined) {
  const exportFile = useCallback(async () => {
    if (!handle) return;
    const file = await handle.getFile();

    // Try Web Share API first
    if (navigator.share && navigator.canShare) {
      const shareData = {
        files: [file],
        title: file.name,
      };
      if (navigator.canShare(shareData)) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          // If the user canceled or it failed, fall back to download
          if ((err as Error).name !== 'AbortError') {
            console.error('Web Share failed', err);
          } else {
            // User aborted share, don't trigger download
            return;
          }
        }
      }
    }

    // Fallback to download
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = handle.name;
    a.click();
    URL.revokeObjectURL(url);
  }, [handle]);

  return { exportFile };
}
