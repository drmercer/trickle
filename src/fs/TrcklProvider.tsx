import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useCurrentOpenFile } from './FileProvider';
import { DefaultTrickleJsonFile, type TrickleJsonFile } from '../types/trckl';
import { LoadingPage } from '../components/pages/LoadingPage';

export type TrickleContext = {
  data: TrickleJsonFile;
  updateData: (f: (prev: TrickleJsonFile) => TrickleJsonFile) => Promise<void>;
};

const TricklContext = createContext<TrickleContext | null>(null);

export function useFileData(): TrickleContext {
  const context = useContext(TricklContext);
  if (!context) {
    throw new Error('useFileData must be used within a TrcklProvider');
  }
  return context;
}

async function readFileAsJson(
  file: FileSystemFileHandle,
): Promise<TrickleJsonFile> {
  const f = await file.getFile();
  const content = await f.text();
  return JSON.parse(content);
}

async function writeJsonToFile(
  file: FileSystemFileHandle,
  data: TrickleJsonFile,
): Promise<void> {
  const writable = await file.createWritable();
  try {
    await writable.write(JSON.stringify(data, null, 2));
  } finally {
    await writable.close();
  }
}

// A react provider component that takes the current open file from FileProvider, loads and parses it as JSON, and provides it in context with a setter to update the file
export function TrcklProvider({ children }: { children: React.ReactNode }) {
  const file = useCurrentOpenFile();
  const [data, setData] = useState<TrickleJsonFile>(DefaultTrickleJsonFile);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    readFileAsJson(file.handle)
      .then(setData)
      .catch((err) => {
        console.error('Failed to load or parse JSON');
        setError(err);
      })
      .finally(() => setLoading(false));
  }, [file]);

  const updateData = useCallback(
    (f: (prev: TrickleJsonFile) => TrickleJsonFile) => {
      const { promise, resolve, reject } = Promise.withResolvers<void>();
      setData((prev) => {
        // asynchronously save the new data, but revert if it fails
        const result = navigator.locks.request(
          'write-file',
          { mode: 'exclusive' },
          async () => {
            let freshPrev: TrickleJsonFile | undefined;
            try {
              // read and write the file inside the lock, to ensure each update applies sequentially on the latest data
              freshPrev = await readFileAsJson(file.handle);
              const updated = f(freshPrev);
              await writeJsonToFile(file.handle, updated);
            } catch (err) {
              console.error('Failed to write JSON to file', err);
              setError(err);
              setData(freshPrev || prev); // revert to previous data
            }
          },
        );
        result.then(resolve, reject);
        return f(prev);
      });
      return promise;
    },
    [file],
  );

  if (loading) {
    return <LoadingPage why={`Opening "${file.name}"...`} />;
  }

  if (error) {
    return <div>Error: {error?.message ?? error}</div>;
  }

  return (
    <TricklContext.Provider value={{ data, updateData }}>
      {children}
    </TricklContext.Provider>
  );
}
