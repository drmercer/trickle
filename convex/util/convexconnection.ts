import { WithoutSystemFields } from "convex/server";
import { Connection, NewConnection } from "../../src/types/connection";
import { niceIdFromConvexId } from "../../src/utils/convex";
import { Doc } from "../_generated/dataModel";
import { UserId } from "../../src/types/user";

export function inflateConnection(doc: Doc<'connections'>): Connection {
  const id = niceIdFromConvexId(doc._id);
  return {
    id,
    name: doc.name,
    typeDetails: doc.typeDetails,
  };
}

function newApiKey(): string {
  // // generate 32-byte API key
  // const bytes = Array.from({ length: 32 }, () => Math.floor(Math.random() * 256));
  // // encode in URL-safe base64
  // // (see https://en.wikipedia.org/wiki/Base64#Variants_summary_table)
  // return btoa(String.fromCharCode.apply(null, bytes))
  //   .replace(/\+/g, '-')
  //   .replace(/\//g, '_')
  //   .replace(/=/g, '')

  // TODO use base64 instead of base36 (but the above doesn't work in Convex)
  return Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2)
}

export function deflateNewConnection(c: NewConnection, ownerId: UserId): WithoutSystemFields<Doc<'connections'>> {
  return {
    ownerId,
    name: c.name,
    typeDetails: c.typeDetails.type === 'api' ? {
      apiKey: newApiKey(),
      ...c.typeDetails,
    } : c.typeDetails,
  }
}
