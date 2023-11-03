import { createContext, useContext, useEffect, useState } from 'react';

interface LocalCache {
  memoryCache: Map<string, any>;
  set(key: string, value: any): void;
  get(key: string): any;
  clear(): void;
}

const PREFIX = 'cache/';

// this is in a context so that it's shared across all invocations
export const LocalCacheContext = createContext<LocalCache>({
  // We cache in memory as well, so that later uses of the same key (e.g. in a hook) can load instantly without waiting for the effect
  memoryCache: new Map(),
  set(key, value) {
    this.memoryCache.set(key, value);
    if (value === undefined) {
      localStorage.removeItem(PREFIX + key);
    } else {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    }
  },
  get(key) {
    const cached = this.memoryCache.get(key);
    if (cached != null) {
      return cached;
    }
    const raw = localStorage.getItem(PREFIX + key);
    try {
      if (raw) {
        const parsed = JSON.parse(raw);
        this.memoryCache.set(key, parsed);
        return parsed;
      } else {
        return undefined;
      }
    } catch (err) {
      console.warn('Malformed JSON for key ' + key, err);
      return undefined;
    }
  },
  clear() {
    this.memoryCache.clear();
    getLocalStorageKeys()
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  },
});

export function useCachedIfNullish<T>(key: string, value: T): T {
  const cache = useContext(LocalCacheContext);
  const [cached, setCached] = useState<T | undefined>(() => {
    return cache.memoryCache.get(key);
  });

  // Only populate cached on initial load (or if key changes for some crazy reason)
  useEffect(() => {
    setCached(cache.get(key));
  }, [cache, key]);

  // Update localStorage whenever value changes (and is not nullish)
  useEffect(() => {
    if (value != null) {
      console.info(`Writing cache for key ${key}`);
      cache.set(key, value);
      setCached(value);
    }
  }, [cache, key, value]);

  return cached as T;
}

function getLocalStorageKeys() {
  const arr: string[] = [];
  const length = localStorage.length;
  for (let i = 0; i < length; i++) {
    const key = localStorage.key(length);
    if (key != null) {
      arr.push(key);
    } else {
      break;
    }
  }
  return arr;
}
