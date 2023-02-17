import { createContext, ReactNode, useCallback, useContext, useState } from "react";

const SavingStateContext = createContext(false);
const SetSavingStateContext = createContext<(f: (saves: Symbol[]) => Symbol[]) => void>(() => { });

export interface SavingStateProviderProps {
  children: ReactNode
}

export function SavingStateProvider({ children }: SavingStateProviderProps) {
  const [runningSaves, setRunningSaves] = useState<Symbol[]>([]);

  return <SavingStateContext.Provider value={runningSaves.length > 0}>
    <SetSavingStateContext.Provider value={setRunningSaves}>
      {children}
    </SetSavingStateContext.Provider>
  </SavingStateContext.Provider>
}

export function useSavingState(): boolean {
  return useContext(SavingStateContext);
}

export function useWithSavingState<A extends unknown[], R>(
  name: string,
  f: (...args: A) => Promise<R>,
): (...args: A) => Promise<R> {
  const setRunningSaves = useContext(SetSavingStateContext);
  return useCallback(async (...args) => {
    const saveName = Symbol(`${name} ${new Date().toLocaleTimeString()}`);
    setRunningSaves(saves => [...saves, saveName]);
    try {
      return await f(...args);
    } finally {
      setRunningSaves(saves => saves.filter(s => s !== saveName));
    }
  }, [f, name, setRunningSaves])
}
