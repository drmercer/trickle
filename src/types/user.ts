import type { GenericId } from 'convex/values';

export type UserId = GenericId<'users'>;

export interface User {
  _id: UserId;
  tokenId: string;
}
