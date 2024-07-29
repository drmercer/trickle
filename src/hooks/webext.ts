import { useState, useCallback, useEffect } from 'react';
import {
  DataStore,
  makeCallAsTrickle,
  WebextAction,
  WebextActionResult,
} from '../webext/shared';

export type DispatchWebextAction = (
  action: WebextAction,
) => Promise<WebextActionResult>;

export function useWebextReducer(): [
  DataStore | undefined,
  DispatchWebextAction,
] {
  const [store, setStore] = useState<DataStore | undefined>(undefined);

  const needToLoad = !store;

  const dispatch: DispatchWebextAction = useCallback(async (action) => {
    // (If needed) set loading flag?
    const result = await makeCallAsTrickle('ReducerAction', action);
    if (result.updatedStore) {
      setStore(result.updatedStore);
    }
    return result;
  }, []);

  useEffect(() => {
    if (needToLoad) {
      dispatch({ action: 'GetStore' });
    }
  }, [dispatch, needToLoad]);

  return [store, dispatch];
}
