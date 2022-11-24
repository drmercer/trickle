import type { API as ConvexAPI } from '../../../convex/_generated/api';
import { NamedQuery, OptimisticLocalStore, QueryNames } from 'convex/browser';

export function transformQueryIfLoaded<Name extends QueryNames<ConvexAPI>>(
  store: OptimisticLocalStore<ConvexAPI>,
  name: Name,
  args: Parameters<NamedQuery<ConvexAPI, Name>>,
  f: (val: ReturnType<NamedQuery<ConvexAPI, Name>>) => ReturnType<NamedQuery<ConvexAPI, Name>>,
) {
  const value = store.getQuery(name, args);
  if (value !== undefined) {
    store.setQuery(name, args, f(value));
  }
}
