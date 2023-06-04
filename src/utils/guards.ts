export function isString(x: unknown): x is string {
  return typeof x === 'string';
}

export function isInstanceOf<T>(ctor: Function & { prototype: T }): (x: unknown) => x is T {
  return (x): x is T => x instanceof ctor;
}
