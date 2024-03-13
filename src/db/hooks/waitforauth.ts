import { createContext, useCallback, useContext } from 'react';

export const AuthPromiseContext = createContext(
  Promise.resolve<void>(undefined),
);

export function useWithWaitForAuth<T, U>(f: (t: T) => Promise<U>) {
  const authPromise = useContext(AuthPromiseContext);
  return useCallback(
    async (t: T): Promise<U> => {
      await authPromise;
      return await f(t);
    },
    [f, authPromise],
  );
}
