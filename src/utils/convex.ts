/**
 * Eventually, this file should only be depended on by Convex code!
 *
 * TODO remove this file now that Convex uses branded strings too :D
 */

import type { Id, TableNames } from '../../convex/_generated/dataModel';
import type { NiceId } from './niceid';

/**
 * This accepts a string as well, because some of my IDs got written to the database as a string... :rip:
 */
export function niceIdFromConvexId<T extends TableNames>(
  id: Id<T> | string,
): NiceId<T> {
  return String(id) as NiceId<T>;
}

export function niceIdToConvexId<T extends TableNames>(
  tableName: T,
  id: NiceId<T>,
): Id<T> {
  return String(id) as Id<T>;
}
