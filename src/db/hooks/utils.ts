import type { API as ConvexAPI } from '../../../convex/_generated/api';
import { ArgsObject, NamedQuery, OptimisticLocalStore, PublicQueryNames } from 'convex/browser';

export function transformQueryIfLoaded<Name extends PublicQueryNames<ConvexAPI>>(
  store: OptimisticLocalStore<ConvexAPI>,
  name: Name,
  // @ts-ignore // idk why this complains - it has the same type as setQuery's params
  args: ArgsObject<NamedQuery<ConvexAPI, Name>>,
  f: (val: ReturnType<NamedQuery<ConvexAPI, Name>>) => ReturnType<NamedQuery<ConvexAPI, Name>>,
) {
  const value = store.getQuery(name, args);
  if (value !== undefined) {
    store.setQuery(name, args, f(value));
  }
}
