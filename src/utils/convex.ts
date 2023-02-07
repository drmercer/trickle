import type { Id } from "../../convex/_generated/dataModel";

export function withNiceId<K extends { _id: Id }>(
  record: K,
): Omit<K, '_id'> & { _id: string } {
  return {
    ...record,
    _id: String(record._id),
  };
}
