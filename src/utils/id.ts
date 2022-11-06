import { nanoid } from 'nanoid';

export function randomWorkspaceId(): string {
  return nanoid(32);
}
