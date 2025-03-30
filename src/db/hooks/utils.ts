import type { OptimisticLocalStore } from 'convex/browser';
import type { FunctionReference, FunctionReturnType } from 'convex/server';

export function transformQueryIfLoaded<Name extends FunctionReference<'query'>>(
  store: OptimisticLocalStore,
  name: Name,
  args: Name['_args'],
  f: (val: FunctionReturnType<Name>) => FunctionReturnType<Name>,
) {
  const value = store.getQuery(name, args);
  if (value !== undefined) {
    store.setQuery(name, args, f(value));
  }
}
