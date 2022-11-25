import { useState, useCallback, useEffect } from 'react';
import { getCurrentSite, getStore, updateStore } from '../webext/calls';
import { DataStore, receiveCallsAsTrickle } from "../webext/shared";

export type PatchStore = (patch: Partial<DataStore>) => Promise<void>;

export function useDataStore(): [DataStore | undefined, PatchStore] {
  const [store, setStore] = useState<DataStore | undefined>(undefined);

  const needToLoad = !store;

  useEffect(() => {
    if (needToLoad) {
      const load = async () => setStore(await getStore())
      load();
    }
  }, [needToLoad]);

  // Allow the webext to notify us when the store is updated
  useEffect(() => {
    return receiveCallsAsTrickle(async (msg) => {
      if (msg.action === 'NotifyStoreChanged') {
        setStore(msg.updatedStore);
        return { action: msg.action };
      } else {
        // TODO when I add more calls, what do I do?
        return { action: msg.action };
      }
    });
  }, []);

  const patchStore: PatchStore = useCallback(async (patch) => {
    if (store) {
      // optimistic update
      setStore({
        ...store,
        ...patch
      });
    }
    try {
      const updated = await updateStore(patch);
      setStore(updated);
    } catch (err) {
      console.warn(`Failed to patch store`, err);
      setStore(store);
    }
  }, [store]);

  return [store, patchStore];
}

export function useCurrentSite(): string | null | undefined {
  const [site, setSite] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    getCurrentSite().then(
      site => {
        console.log('Current site:', site);
        setSite(site || null);
      },
      e => {
        console.error('Failed to get current site', e);
        setSite(null);
      },
    )
  }, [])
  return site;
}
