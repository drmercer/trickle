import { useState, useEffect, useCallback } from 'react';
import * as idb from 'idb-keyval';

export type FileSource = 'opfs' | 'webfs';

export interface FileHandleInfo {
  handle: FileSystemFileHandle;
  source: FileSource;
}

const IDB_KEY = 'v2_file_handle';

export function useFileSystem() {
  const [fileInfo, setFileInfo] = useState<FileHandleInfo | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  const checkPermission = async (handle: FileSystemFileHandle) => {
    const options: FileSystemHandlePermissionDescriptor = { mode: 'readwrite' };
    if ((await handle.queryPermission(options)) === 'granted') {
      return true;
    }
    return false;
  };

  useEffect(() => {
    async function loadHandle() {
      try {
        const stored = await idb.get<{
          handle: FileSystemFileHandle;
          source: FileSource;
        }>(IDB_KEY);
        if (stored) {
          const { handle, source } = stored;
          setFileInfo({ handle, source });

          if (source === 'opfs') {
            setHasPermission(true);
          } else {
            const granted = await checkPermission(handle);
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
  }, []);

  const requestPermission = useCallback(async () => {
    if (!fileInfo) return;
    const options: FileSystemHandlePermissionDescriptor = { mode: 'readwrite' };
    const result = await fileInfo.handle.requestPermission(options);
    if (result === 'granted') {
      setHasPermission(true);
    }
  }, [fileInfo]);

  const setHandle = useCallback(
    async (handle: FileSystemFileHandle, source: FileSource) => {
      await idb.set(IDB_KEY, { handle, source });
      setFileInfo({ handle, source });
      setHasPermission(true);
    },
    [],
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

  const disconnect = useCallback(async () => {
    await idb.del(IDB_KEY);
    setFileInfo(null);
    setHasPermission(false);
  }, []);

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
    hasPermission,
    loading,
    requestPermission,
    createOpfsFile,
    chooseWebFsFile,
    saveOpfsToWebFs,
    disconnect,
  };
}
