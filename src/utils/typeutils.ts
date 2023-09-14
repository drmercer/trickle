/**
 * Based on https://spin.atomicobject.com/2018/01/15/typescript-flexible-nominal-typing/, but strict
 */
export type Branded<T, BrandName extends string> = T & { $_brand_$: BrandName };
export type BrandedString<BrandName extends string> = Branded<
  string,
  BrandName
>;
