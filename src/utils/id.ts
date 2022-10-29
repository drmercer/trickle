import { nanoid } from 'nanoid';

export function randomProjectId(): string {
  return nanoid(32);
}
