import type { WithoutSystemFields } from 'convex/server';
import type { Connection, NewConnection } from '../../src/types/connection';
import { niceIdFromConvexId } from '../../src/utils/convex';
import type { Doc } from '../_generated/dataModel';
import type { UserId } from '../../src/types/user';

export function inflateConnection(doc: Doc<'connections'>): Connection {
  const id = niceIdFromConvexId(doc._id);
  return {
    id,
    name: doc.name,
    typeDetails: doc.typeDetails,
  };
}

function newApiKey(): string {
  // generate 32-byte API key
  const bytes: number[] = Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 256),
  );
  // encode in URL-safe base64
  // (see https://en.wikipedia.org/wiki/Base64#Variants_summary_table)
  return btoa(String.fromCharCode.apply(null, bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

export function deflateNewConnection(
  c: NewConnection,
  ownerId: UserId,
): WithoutSystemFields<Doc<'connections'>> {
  return {
    ownerId,
    name: c.name,
    typeDetails:
      c.typeDetails.type === 'api'
        ? {
            apiKey: newApiKey(),
            ...c.typeDetails,
          }
        : c.typeDetails,
  };
}
