/**
 * This file should not have any runtime dependencies on Convex!
 *
 * (Convex used to use an actual Id class, so I translated it to and
 * from my own branded string types. Nowadays this is just a type alias.)
 */

import type { Id, TableNames } from '../../convex/_generated/dataModel';

export type NiceId<Kind extends TableNames> = Id<Kind>;

export function tempId<Kind extends TableNames>(): NiceId<Kind> {
  return (Math.random().toString(36) + '_temp') as NiceId<Kind>;
}

export function isTempId(id: NiceId<TableNames>): boolean {
  return id.endsWith('_temp');
}
