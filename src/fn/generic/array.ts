export function* range(start: number, end: number, step = 1): Generator<number, void, unknown> {
  for (let i = start; i < end; i += step) {
    yield i;
  }
}

export function rangeArr(start: number, end: number, step = 1): number[] {
  return Array.from(range(start, end, step));
}

export const isNotIn = <T>(arr: readonly T[]) => (el: T) => !arr.includes(el);

export function arrayEqual<T>(a: readonly T[], b: readonly T[]) {
  const aLength = a.length;
  if (aLength !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

export function partition<T>(a: readonly T[], p: (t: T) => boolean): [trueEls: T[], falseEls: T[]] {
  const tru: T[] = [];
  const fals: T[] = [];
  for (const t of a) {
    if (p(t)) {
      tru.push(t);
    } else {
      fals.push(t);
    }
  }
  return [tru, fals];
}
