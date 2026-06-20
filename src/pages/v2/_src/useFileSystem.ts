import { useState, useEffect, useCallback } from 'react';
import * as idb from 'idb-keyval';

export type FileSource = 'opfs' | 'webfs';

export interface FileHandleInfo {
  handle: FileSystemFileHandle;
  source: FileSource;
}

const IDB_RECENT_FILES_KEY = 'v2_recent_files';
const IDB_ACTIVE_FILE_KEY = 'v2_active_file';

export function useFileSystem() {
  const [fileInfo, setFileInfo] = useState<FileHandleInfo | null>(null);
  const [recentFiles, setRecentFiles] = useState<FileHandleInfo[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  const checkPermission = useCallback(async (handle: FileSystemFileHandle) => {
    const options: FileSystemHandlePermissionDescriptor = { mode: 'readwrite' };
    if ((await handle.queryPermission(options)) === 'granted') {
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    async function loadHandle() {
      try {
        // Migration from old key
        const oldStored = await idb.get<FileHandleInfo>('v2_file_handle');
        if (oldStored) {
          await idb.set(IDB_ACTIVE_FILE_KEY, oldStored);
          await idb.set(IDB_RECENT_FILES_KEY, [oldStored]);
          await idb.del('v2_file_handle');
        }

        const recent =
          (await idb.get<FileHandleInfo[]>(IDB_RECENT_FILES_KEY)) || [];
        setRecentFiles(recent);

        const active = await idb.get<FileHandleInfo>(IDB_ACTIVE_FILE_KEY);
        if (active) {
          setFileInfo(active);

          if (active.source === 'opfs') {
            setHasPermission(true);
          } else {
            const granted = await checkPermission(active.handle);
            setHasPermission(granted);
          }
        }
      } catch (err) {
        console.error('Failed to load file handle', err);
      } finally {
        setLoading(false);
      }
    }
    loadHandle();
  }, [checkPermission]);

  const requestPermission = useCallback(async () => {
    if (!fileInfo) return;
    const options: FileSystemHandlePermissionDescriptor = { mode: 'readwrite' };
    const result = await fileInfo.handle.requestPermission(options);
    if (result === 'granted') {
      setHasPermission(true);
    }
  }, [fileInfo]);

  const addRecentFile = useCallback(
    async (handle: FileSystemFileHandle, source: FileSource) => {
      const newInfo: FileHandleInfo = { handle, source };
      setRecentFiles((prev) => {
        const filtered = prev.filter((f) => f.handle.name !== handle.name);
        const next = [newInfo, ...filtered];
        idb.set(IDB_RECENT_FILES_KEY, next);
        return next;
      });
      return newInfo;
    },
    [],
  );

  const setHandle = useCallback(
    async (handle: FileSystemFileHandle, source: FileSource) => {
      const info = await addRecentFile(handle, source);
      await idb.set(IDB_ACTIVE_FILE_KEY, info);
      setFileInfo(info);
      setHasPermission(true);
    },
    [addRecentFile],
  );

  const importFile = useCallback(async () => {
    return new Promise<void>((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.md,text/markdown';
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const content = await file.text();
          const root = await navigator.storage.getDirectory();
          const handle = await root.getFileHandle(file.name, { create: true });
          const writable = await handle.createWritable();
          await writable.write(content);
          await writable.close();
          await setHandle(handle, 'opfs');
        }
        resolve();
      };
      input.click();
    });
  }, [setHandle]);

  const exportFile = useCallback(async () => {
    if (!fileInfo) return;
    const file = await fileInfo.handle.getFile();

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
    const content = await file.text();
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileInfo.handle.name;
    a.click();
    URL.revokeObjectURL(url);
  }, [fileInfo]);

  const writeFile = useCallback(
    async (content: string) => {
      if (!fileInfo) return;
      const writable = await fileInfo.handle.createWritable();
      await writable.write(content);
      await writable.close();
    },
    [fileInfo],
  );

  const createOpfsFile = useCallback(async () => {
    const root = await navigator.storage.getDirectory();
    const handle = await root.getFileHandle('tasks.md', { create: true });
    // Write a default empty checkbox so it's a valid task file
    const writable = await handle.createWritable();
    await writable.write('- [ ] My first task');
    await writable.close();
    await setHandle(handle, 'opfs');
  }, [setHandle]);

  const chooseWebFsFile = useCallback(async () => {
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [
          {
            description: 'Markdown Files',
            accept: { 'text/markdown': ['.md'] },
          },
        ],
      });
      await setHandle(handle, 'webfs');
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        throw err;
      }
    }
  }, [setHandle]);

  const closeFile = useCallback(async () => {
    await idb.del(IDB_ACTIVE_FILE_KEY);
    setFileInfo(null);
    setHasPermission(false);
  }, []);

  const openFile = useCallback(
    async (info: FileHandleInfo) => {
      if (info.source === 'webfs') {
        const granted = await checkPermission(info.handle);
        if (!granted) {
          // If not granted, we'll let the UI call requestPermission later
          // but we still set it as active
          setHasPermission(false);
        } else {
          setHasPermission(true);
        }
      } else {
        setHasPermission(true);
      }
      await idb.set(IDB_ACTIVE_FILE_KEY, info);
      setFileInfo(info);
    },
    [checkPermission],
  );

  const saveOpfsToWebFs = useCallback(async () => {
    if (!fileInfo || fileInfo.source !== 'opfs') return;

    try {
      const newHandle = await window.showSaveFilePicker({
        suggestedName: 'tasks.md',
        types: [
          {
            description: 'Markdown Files',
            accept: { 'text/markdown': ['.md'] },
          },
        ],
      });

      const oldFile = await fileInfo.handle.getFile();
      const content = await oldFile.text();

      const writable = await newHandle.createWritable();
      await writable.write(content);
      await writable.close();

      // Delete from OPFS
      const root = await navigator.storage.getDirectory();
      await root.removeEntry(fileInfo.handle.name);

      await setHandle(newHandle, 'webfs');
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        throw err;
      }
    }
  }, [fileInfo, setHandle]);

  return {
    fileInfo,
    recentFiles,
    hasPermission,
    loading,
    requestPermission,
    createOpfsFile,
    chooseWebFsFile,
    importFile,
    exportFile,
    writeFile,
    saveOpfsToWebFs,
    closeFile,
    openFile,
  };
}
