export function isString(x: unknown): x is string {
  return typeof x === 'string';
}

export function isInstanceOf<T>(
  ctor: Function & { prototype: T },
): (x: unknown) => x is T {
  return (x): x is T => x instanceof ctor;
}

export type Falsy = false | 0 | '' | null | undefined | typeof NaN;
export type Truthy<T> = Exclude<T, Falsy>;

export function isTruthy<T>(x: T | Falsy): x is T {
  return !!x;
}
