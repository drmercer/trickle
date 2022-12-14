import { GenericId } from "convex/dist/types/values/values";

export type UserId = GenericId<'users'>;

export interface User {
  _id: UserId;
  tokenId: string;
}
