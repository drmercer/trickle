/**
 * This file should not have any dependencies on Convex!
 */

import { BrandedString } from "./typeutils";

export type NiceId<Kind extends string> = BrandedString<`document:${Kind}`>;

export function randomNiceId<Kind extends string>(): NiceId<Kind> {
  const raw: string = Math.random().toString(36) + '_temp';
  return raw as NiceId<Kind>;
}
