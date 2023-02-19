/**
 * This file should not have any dependencies on Convex!
 */

import { BrandedString } from "./typeutils";

export type NiceId<Kind extends string> = BrandedString<`document:${Kind}`>;

export function unsafeNiceId<Kind extends string>(s: string): NiceId<Kind> {
  return s as NiceId<Kind>;
}

export function randomNiceId<Kind extends string>(): NiceId<Kind> {
  return unsafeNiceId<Kind>(Math.random().toString(36) + '_temp');
}
