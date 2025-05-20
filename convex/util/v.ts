import { v, type Validator } from 'convex/values';

export function nullish<T>(validator: Validator<T>) {
  return v.optional(v.union(validator, v.null()));
}
