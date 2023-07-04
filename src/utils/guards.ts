export function isString(x: unknown): x is string {
  return typeof x === 'string';
}

export function isInstanceOf<T>(ctor: Function & { prototype: T }): (x: unknown) => x is T {
  return (x): x is T => x instanceof ctor;
}

export function isTruthy<T>(x: T | false | 0 | '' | null | undefined | typeof NaN): x is T {
  return !!x;
}
