export function* range(start: number, end: number, step = 1): Generator<number, void, unknown> {
  for (let i = start; i < end; i += step) {
    yield i;
  }
}

export function rangeArr(start: number, end: number, step = 1): number[] {
  return Array.from(range(start, end, step));
}

export const isNotIn = <T>(arr: readonly T[]) => (el: T) => !arr.includes(el);
