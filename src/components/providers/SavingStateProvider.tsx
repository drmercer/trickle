import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from 'react';

const SavingStateContext = createContext(false);
const SetSavingStateContext = createContext<
  (f: (saves: number[]) => number[]) => void
>(() => {});

export interface SavingStateProviderProps {
  children: ReactNode;
}

export function SavingStateProvider({ children }: SavingStateProviderProps) {
  const [runningSaves, setRunningSaves] = useState<number[]>([]);

  return (
    <SavingStateContext.Provider value={runningSaves.length > 0}>
      <SetSavingStateContext.Provider value={setRunningSaves}>
        {children}
      </SetSavingStateContext.Provider>
    </SavingStateContext.Provider>
  );
}

export function useSavingState(): boolean {
  return useContext(SavingStateContext);
}

export function useWithSavingState<A extends unknown[], R>(
  f: (...args: A) => Promise<R>,
): (...args: A) => Promise<R> {
  const setRunningSaves = useContext(SetSavingStateContext);
  return useCallback(
    async (...args) => {
      const saveTimestamp = Date.now() + Math.random();
      setRunningSaves((saves) => [...saves, saveTimestamp]);
      try {
        return await f(...args);
      } finally {
        setRunningSaves((saves) => saves.filter((s) => s !== saveTimestamp));
      }
    },
    [f, setRunningSaves],
  );
}
