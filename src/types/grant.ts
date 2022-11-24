import { GenericId } from "convex/values";
import { Id } from "../../convex/_generated/dataModel";

export type GrantId = GenericId<'grants'>;

export function randomGrantId(): GrantId {
  return new Id('grants', Math.random().toString(36));
}

export function grantIdByKey(key: string): GrantId {
  return new Id('grants', key);
}

export interface Grant {
  readonly _id: GrantId
  readonly name: string
  readonly workspaceId: string
}

export type NewGrant = Omit<Grant, '_id'>;
