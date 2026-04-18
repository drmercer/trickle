import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import * as idb from 'idb-keyval';
import { DefaultTrickleJsonFile } from '../types/trckl';
import { LoadingPage } from '../components/pages/LoadingPage';
import { useExportData } from '../hooks/export';

export interface FileHandle {
  name: string;
  handle: FileSystemFileHandle;
}

const FileContext = createContext<FileHandle | null>(null);

export function useCurrentOpenFile(): FileHandle {
  const file = useContext(FileContext);
  if (!file) {
    throw new Error('useCurrentOpenFile must be used within a FileProvider');
  }
  return file;
}

/**
 * For now we only use OPFS to store the file handles, but in the future we might want to also support the Web FS API for browsers that support it.
 */
export function FileProvider({ children }: { children: React.ReactNode }) {
  const [files, setFiles] = useState<FileHandle[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentOpenFile, setCurrentOpenFile] = useState<FileHandle | null>(
    null,
  );
  const exportData = useExportData();

  const loadFiles = useCallback(async () => {
    try {
      setLoading(!files.length);
      const [stored, lastOpenedFileName] = await idb.getMany([
        'files',
        'lastOpenedFile',
      ]);
      let fs: FileHandle[] = stored || [];

      if (fs.length === 0) {
        // Automatically create a new file with exported data
        try {
          const data = await exportData();
          const root = await navigator.storage.getDirectory();
          const handle = await root.getFileHandle('My data', { create: true });
          const writable = await handle.createWritable();
          try {
            await writable.write(JSON.stringify(data, null, 2));
          } finally {
            await writable.close();
          }
          const newFile: FileHandle = {
            name: handle.name,
            handle,
          };
          fs = [newFile];
          await idb.set('files', fs);
          await idb.set('lastOpenedFile', newFile.name);
        } catch (err) {
          // If the user is not authenticated or the network is down, we might not be able to export data yet.
          // That's fine, we'll try again later or the user can manually add a file.
          console.warn(
            'Failed to automatically export data on first load',
            err,
          );
        }
      }

      setFiles(fs);

      const fileNameToOpen = lastOpenedFileName || fs[0]?.name;
      if (fileNameToOpen) {
        const match = fs.find(
          (file: FileHandle) => file.name === fileNameToOpen,
        );
        if (match) {
          setCurrentOpenFile(match);
        }
      }
    } catch (error) {
      console.error('Failed to load files:', error);
    } finally {
      setLoading(false);
    }
  }, [files.length, exportData]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const addFile = async () => {
    try {
      const root = await navigator.storage.getDirectory();
      const handle = await root.getFileHandle(
        prompt('Enter file name:', 'My data') || 'My data',
        { create: true },
      );
      const file = await handle.createWritable();
      try {
        await file.write(JSON.stringify(DefaultTrickleJsonFile, null, 2));
      } finally {
        await file.close();
      }
      const newFile: FileHandle = {
        name: handle.name,
        handle,
      };
      await idb.update('files', (files) => {
        if (!Array.isArray(files)) {
          return [newFile];
        } else {
          return [...files, newFile];
        }
      });
      await loadFiles();
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('Failed to add file:', error);
      }
    }
  };

  const openFile = async (file: FileHandle) => {
    try {
      setCurrentOpenFile(file);
      // asynchronously set lastOpenedFile
      idb.set('lastOpenedFile', file.name).catch((err) => {
        console.error('Failed to save last opened file to IndexedDB', err);
      });
    } catch (error) {
      console.error('Failed to open file:', error);
    }
  };

  const removeFile = async (file: FileHandle) => {
    if (!confirm(`Are you sure you want to remove ${file.name}?`)) {
      return;
    }
    const updated = files.filter((f) => f !== file);
    await idb.set('files', updated);
    setFiles(updated);
  };

  if (loading) {
    return <LoadingPage why="Loading files..." />;
  }

  if (currentOpenFile) {
    return (
      <FileContext.Provider value={currentOpenFile}>
        {children}
      </FileContext.Provider>
    );
  }

  return (
    <div className="t-fullheight">
      {files.length ? (
        <section>
          <h2>Choose a file</h2>
          {files.length === 0 ? (
            <p>No files selected yet.</p>
          ) : (
            <ul>
              {files.map((file, index) => (
                <li key={index} className="t-card">
                  <div>{file.name}</div>
                  <button onClick={() => openFile(file)}>Open</button>
                  <button onClick={() => removeFile(file)}>Remove</button>
                </li>
              ))}
            </ul>
          )}
          <button onClick={addFile}>New File</button>
        </section>
      ) : (
        <section>
          <h2>Welcome!</h2>
          <div>Create a file to get started!</div>
          <button onClick={addFile}>New File</button>
        </section>
      )}
    </div>
  );
}
